/**
 * Bhrigu Kripa Transport - Real-Time Multi-Device Sync Worker (Cloudflare Free Tier)
 * Primary Storage: Cloudflare D1 Database binding `BKT_DB`
 * Fallback Storage: Cloudflare Workers KV binding `BKT_SYNC`
 * Auth Secret: Worker Secret `SYNC_KEY` (compared via Web Crypto SHA-256 + timingSafeEqual)
 */

const KV_SNAPSHOT_KEY = "bkt_sync_snapshot_v1";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Sync-Key",
  "Access-Control-Max-Age": "86400",
  "Cache-Control": "no-store, no-cache, must-revalidate"
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS
    }
  });
}

function getExpectedKey(env) {
  if (!env || env.SYNC_KEY === undefined || env.SYNC_KEY === null) return "";
  return String(env.SYNC_KEY).trim();
}

async function verifySyncKey(providedRaw, expectedRaw) {
  const provided = String(providedRaw || "").trim();
  const expected = String(expectedRaw || "").trim();
  if (!provided || !expected) return false;

  if (typeof crypto !== "undefined" && crypto.subtle && typeof crypto.subtle.timingSafeEqual === "function") {
    const encoder = new TextEncoder();
    const [providedHash, expectedHash] = await Promise.all([
      crypto.subtle.digest("SHA-256", encoder.encode(provided)),
      crypto.subtle.digest("SHA-256", encoder.encode(expected))
    ]);
    return crypto.subtle.timingSafeEqual(providedHash, expectedHash);
  }

  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ provided.charCodeAt(i);
  }
  return diff === 0;
}

function getStorageMode(env) {
  if (env && env.BKT_DB && typeof env.BKT_DB.prepare === "function") return "d1";
  if (env && env.BKT_SYNC && typeof env.BKT_SYNC.get === "function") return "kv";
  return "none";
}

async function ensureD1Schema(db) {
  await db.batch([
    db.prepare(
      "CREATE TABLE IF NOT EXISTS bkt_items (" +
      "kind TEXT NOT NULL, " +
      "item_key TEXT NOT NULL, " +
      "payload TEXT, " +
      "client_ts INTEGER NOT NULL, " +
      "server_ts INTEGER NOT NULL, " +
      "deleted INTEGER NOT NULL DEFAULT 0, " +
      "PRIMARY KEY (kind, item_key))"
    ),
    db.prepare(
      "CREATE INDEX IF NOT EXISTS idx_bkt_items_server_ts ON bkt_items (server_ts)"
    )
  ]);
}

async function withD1SchemaRetry(db, fn) {
  try {
    return await fn();
  } catch (err) {
    const msg = err && err.message ? err.message : String(err || "");
    if (/no such table/i.test(msg)) {
      await ensureD1Schema(db);
      return await fn();
    }
    throw err;
  }
}

function emptySyncDelta(storageMode, serverTs) {
  return {
    ok: true,
    storage: storageMode,
    serverTime: serverTs,
    memos: [],
    deletedIds: [],
    parties: [],
    vehicles: [],
    meta: {}
  };
}

function parseRowsToDelta(rows, storageMode, fallbackServerTs) {
  let maxServerTs = Number(fallbackServerTs) || 0;
  const delta = emptySyncDelta(storageMode, maxServerTs);

  for (const row of rows) {
    const rowServerTs = Number(row.server_ts) || 0;
    if (rowServerTs > maxServerTs) maxServerTs = rowServerTs;

    if (Number(row.deleted) === 1) {
      if (row.kind === "bilty") {
        delta.deletedIds.push({
          id: row.item_key,
          deletedAt: Number(row.client_ts) || rowServerTs
        });
      }
      continue;
    }

    if (!row.payload) continue;
    let parsed;
    try {
      parsed = JSON.parse(row.payload);
    } catch {
      continue;
    }

    if (row.kind === "bilty") delta.memos.push(parsed);
    else if (row.kind === "party") delta.parties.push(parsed);
    else if (row.kind === "vehicle") delta.vehicles.push(parsed);
    else if (row.kind === "meta") delta.meta[row.item_key] = parsed;
  }

  delta.serverTime = maxServerTs;
  return delta;
}

async function d1GetDelta(db, since) {
  return withD1SchemaRetry(db, async () => {
    if (since > 0) {
      const queryResult = await db
        .prepare("SELECT kind, item_key, payload, client_ts, server_ts, deleted FROM bkt_items WHERE server_ts > ? ORDER BY server_ts ASC")
        .bind(since)
        .all();
      const rows = (queryResult && queryResult.results) ? queryResult.results : [];
      return parseRowsToDelta(rows, "d1", since);
    }

    const queryResult = await db
      .prepare("SELECT kind, item_key, payload, client_ts, server_ts, deleted FROM bkt_items ORDER BY server_ts ASC")
      .all();
    const rows = (queryResult && queryResult.results) ? queryResult.results : [];
    return parseRowsToDelta(rows, "d1", 0);
  });
}

function toEpochMs(val, fallback = 0) {
  if (typeof val === "number") return Number.isFinite(val) ? val : fallback;
  if (!val) return fallback;
  const num = Number(val);
  if (Number.isFinite(num)) return num;
  const parsed = Date.parse(String(val));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeSkippedList(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const item of list) {
    if (item && typeof item === "object" && item.number !== undefined) {
      const n = Number(item.number);
      if (!Number.isNaN(n)) {
        out.push({ number: n, date: item.date || "", reason: item.reason || "" });
      }
    } else {
      const n = Number(item);
      if (!Number.isNaN(n) && n > 0) {
        out.push({ number: n, date: "", reason: "" });
      }
    }
  }
  return out;
}

function collectIncomingMutations(body) {
  const mutations = [];
  const now = Date.now();

  if (Array.isArray(body.memos)) {
    for (const m of body.memos) {
      if (!m || !m.id) continue;
      const clientTs = toEpochMs(m.updatedAt) || toEpochMs(m.createdAt) || now;
      mutations.push({
        kind: "bilty",
        key: String(m.id),
        payload: JSON.stringify(m),
        clientTs,
        deleted: 0
      });
    }
  }

  if (Array.isArray(body.deletedIds)) {
    for (const d of body.deletedIds) {
      const id = typeof d === "string" ? d : (d && d.id ? String(d.id) : "");
      if (!id) continue;
      const deletedAt = typeof d === "object" && d ? toEpochMs(d.deletedAt, now) : now;
      mutations.push({
        kind: "bilty",
        key: id,
        payload: null,
        clientTs: deletedAt,
        deleted: 1
      });
    }
  }

  if (Array.isArray(body.parties)) {
    for (const p of body.parties) {
      if (!p || (!p.id && !p.name)) continue;
      const key = p.name ? String(p.name).trim().toUpperCase() : String(p.id);
      if (!key) continue;
      const clientTs = toEpochMs(p.updatedAt) || toEpochMs(p.createdAt) || now;
      mutations.push({
        kind: "party",
        key,
        payload: JSON.stringify(p),
        clientTs,
        deleted: 0
      });
    }
  }

  if (Array.isArray(body.vehicles)) {
    for (const v of body.vehicles) {
      const rawNo = v && (v.truckNo || v.vehicleNo || v.number || v.id);
      if (!v || !rawNo) continue;
      const key = String(rawNo).trim().toUpperCase().replace(/[^A-Z0-9]/g, "") || String(v.id);
      if (!key) continue;
      const clientTs = toEpochMs(v.updatedAt) || toEpochMs(v.createdAt) || now;
      mutations.push({
        kind: "vehicle",
        key,
        payload: JSON.stringify(v),
        clientTs,
        deleted: 0
      });
    }
  }

  if (body.meta && typeof body.meta === "object") {
    for (const metaKey of ["skipped_memo", "skipped_lr"]) {
      const val = body.meta[metaKey];
      if (!val || !Array.isArray(val.numbers)) continue;
      const updatedAt = toEpochMs(val.updatedAt, now);
      mutations.push({
        kind: "meta",
        key: metaKey,
        payload: JSON.stringify({
          numbers: normalizeSkippedList(val.numbers),
          updatedAt
        }),
        clientTs: updatedAt,
        deleted: 0
      });
    }
  }

  return mutations;
}

async function d1PostSync(db, body) {
  const mutations = collectIncomingMutations(body);
  const since = Math.max(0, Number(body.since) || 0);

  if (mutations.length > 0) {
    await withD1SchemaRetry(db, async () => {
      const maxRow = await db.prepare("SELECT COALESCE(MAX(server_ts), 0) AS max_ts FROM bkt_items").first();
      let nextServerTs = Math.max(Date.now(), (Number(maxRow && maxRow.max_ts) || 0) + 1);

      const existingMap = new Map();
      if (mutations.length <= 25) {
        for (const mut of mutations) {
          const row = await db
            .prepare("SELECT kind, item_key, client_ts, deleted FROM bkt_items WHERE kind = ? AND item_key = ?")
            .bind(mut.kind, mut.key)
            .first();
          if (row) {
            existingMap.set(`${row.kind}:${row.item_key}`, {
              clientTs: Number(row.client_ts) || 0,
              deleted: Number(row.deleted) === 1
            });
          }
        }
      } else {
        const existingRes = await db.prepare("SELECT kind, item_key, client_ts, deleted FROM bkt_items").all();
        for (const r of (existingRes.results || [])) {
          existingMap.set(`${r.kind}:${r.item_key}`, {
            clientTs: Number(r.client_ts) || 0,
            deleted: Number(r.deleted) === 1
          });
        }
      }

      const statements = [];
      for (const mut of mutations) {
        const compositeKey = `${mut.kind}:${mut.key}`;
        const existing = existingMap.get(compositeKey);
        if (existing && existing.deleted && mut.deleted === 0 && mut.clientTs <= existing.clientTs) {
          continue;
        }
        if (existing && existing.clientTs > mut.clientTs) {
          continue;
        }
        const assignedServerTs = nextServerTs++;
        existingMap.set(compositeKey, { clientTs: mut.clientTs, deleted: mut.deleted === 1 });
        statements.push(
          db.prepare(
            "INSERT INTO bkt_items (kind, item_key, payload, client_ts, server_ts, deleted) " +
            "VALUES (?, ?, ?, ?, ?, ?) " +
            "ON CONFLICT(kind, item_key) DO UPDATE SET " +
            "payload = excluded.payload, client_ts = excluded.client_ts, server_ts = excluded.server_ts, deleted = excluded.deleted"
          ).bind(mut.kind, mut.key, mut.payload, mut.clientTs, assignedServerTs, mut.deleted)
        );
      }

      for (let i = 0; i < statements.length; i += 50) {
        await db.batch(statements.slice(i, i + 50));
      }

      if (statements.length > 0) {
        console.log(JSON.stringify({ message: "d1 sync applied", written: statements.length }));
      }
    });
  }

  return await d1GetDelta(db, since);
}

async function kvReadSnapshot(kv) {
  const raw = await kv.get(KV_SNAPSHOT_KEY, "json");
  if (raw && typeof raw === "object") {
    return {
      serverTs: Number(raw.serverTs) || 0,
      items: raw.items && typeof raw.items === "object" ? raw.items : {}
    };
  }
  return { serverTs: 0, items: {} };
}

function kvSnapshotToDelta(snapshot, since) {
  const rows = [];
  for (const compositeKey of Object.keys(snapshot.items)) {
    const row = snapshot.items[compositeKey];
    if (!row) continue;
    if (since > 0 && (Number(row.server_ts) || 0) <= since) continue;
    rows.push(row);
  }
  rows.sort((a, b) => (Number(a.server_ts) || 0) - (Number(b.server_ts) || 0));
  return parseRowsToDelta(rows, "kv", since > 0 ? Math.max(since, snapshot.serverTs) : snapshot.serverTs);
}

async function kvPostSync(kv, body) {
  const snapshot = await kvReadSnapshot(kv);
  const mutations = collectIncomingMutations(body);
  const since = Math.max(0, Number(body.since) || 0);
  let nextServerTs = Math.max(Date.now(), (Number(snapshot.serverTs) || 0) + 1);
  let changed = false;

  for (const mut of mutations) {
    const compositeKey = `${mut.kind}:${mut.key}`;
    const existing = snapshot.items[compositeKey];
    const existingClientTs = existing ? (Number(existing.client_ts) || 0) : 0;
    const existingDeleted = existing ? (Number(existing.deleted) === 1) : false;

    if (existingDeleted && mut.deleted === 0 && mut.clientTs <= existingClientTs) continue;
    if (existing && existingClientTs > mut.clientTs) continue;

    const assignedServerTs = nextServerTs++;
    snapshot.items[compositeKey] = {
      kind: mut.kind,
      item_key: mut.key,
      payload: mut.payload,
      client_ts: mut.clientTs,
      server_ts: assignedServerTs,
      deleted: mut.deleted
    };
    snapshot.serverTs = assignedServerTs;
    changed = true;
  }

  if (changed) {
    await kv.put(KV_SNAPSHOT_KEY, JSON.stringify(snapshot));
  }

  return kvSnapshotToDelta(snapshot, since);
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const storageMode = getStorageMode(env);
    const expectedKey = getExpectedKey(env);

    if (request.method === "GET" && path === "/") {
      return jsonResponse({
        ok: true,
        service: "BKT Cloudflare Real-Time Sync",
        storage: storageMode,
        configured: storageMode !== "none" && Boolean(expectedKey)
      });
    }

    if (!expectedKey) {
      console.error(JSON.stringify({ message: "SYNC_KEY secret missing", path }));
      return jsonResponse({
        ok: false,
        error: "Server SYNC_KEY secret not configured."
      }, 500);
    }

    const providedKey = request.headers.get("X-Sync-Key") || "";
    if (!(await verifySyncKey(providedKey, expectedKey))) {
      console.error(JSON.stringify({ message: "unauthorized sync attempt", path }));
      return jsonResponse({ ok: false, error: "Invalid Sync Key. Check X-Sync-Key." }, 401);
    }

    if (storageMode === "none") {
      console.error(JSON.stringify({ message: "storage binding missing", path }));
      return jsonResponse({
        ok: false,
        storage: "none",
        error: "Storage binding missing. Bind D1 database as BKT_DB (recommended) or KV namespace as BKT_SYNC in Cloudflare Worker Bindings."
      }, 500);
    }

    try {
      if (request.method === "GET" && path === "/ping") {
        if (storageMode === "d1") {
          await ensureD1Schema(env.BKT_DB);
        }
        return jsonResponse({
          ok: true,
          storage: storageMode,
          serverTime: Date.now()
        });
      }

      if (path === "/sync" && request.method === "GET") {
        const since = Math.max(0, Number(url.searchParams.get("since")) || 0);
        if (storageMode === "d1") {
          return jsonResponse(await d1GetDelta(env.BKT_DB, since));
        }
        const snap = await kvReadSnapshot(env.BKT_SYNC);
        return jsonResponse(kvSnapshotToDelta(snap, since));
      }

      if (path === "/sync" && request.method === "POST") {
        let body = {};
        try {
          body = await request.json();
        } catch {
          return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400);
        }
        if (storageMode === "d1") {
          return jsonResponse(await d1PostSync(env.BKT_DB, body || {}));
        }
        return jsonResponse(await kvPostSync(env.BKT_SYNC, body || {}));
      }

      return jsonResponse({ ok: false, error: "Route not found" }, 404);
    } catch (err) {
      console.error(JSON.stringify({
        message: "sync request failed",
        path,
        error: err && err.message ? err.message : "Worker internal error"
      }));
      return jsonResponse({
        ok: false,
        error: err && err.message ? err.message : "Worker internal error"
      }, 500);
    }
  }
};
