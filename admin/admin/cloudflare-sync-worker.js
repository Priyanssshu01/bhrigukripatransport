/**
 * Bhrigu Kripa Transport - Real-Time Multi-Device Sync Worker (Cloudflare D1 / KV)
 * Deploy on Cloudflare Workers (Free Plan) + Bind a D1 Database as `BKT_DB` (recommended)
 * or a KV Namespace as `BKT_SYNC`. Optional Secret/Var: `SYNC_KEY` (default: "0142").
 */

const DEFAULT_SYNC_KEY = "0142";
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
  const configured = env && env.SYNC_KEY !== undefined && env.SYNC_KEY !== null
    ? String(env.SYNC_KEY).trim()
    : "";
  return configured || DEFAULT_SYNC_KEY;
}

function isAuthorized(request, env) {
  const expected = getExpectedKey(env);
  const provided = (request.headers.get("X-Sync-Key") || "").trim();
  if (!provided || provided.length !== expected.length) return false;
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
  await ensureD1Schema(db);
  const maxRow = await db.prepare("SELECT COALESCE(MAX(server_ts), 0) AS max_ts FROM bkt_items").first();
  const maxTs = Number(maxRow && maxRow.max_ts) || 0;

  let queryResult;
  if (since > 0) {
    queryResult = await db
      .prepare("SELECT kind, item_key, payload, client_ts, server_ts, deleted FROM bkt_items WHERE server_ts > ? ORDER BY server_ts ASC")
      .bind(since)
      .all();
  } else {
    queryResult = await db
      .prepare("SELECT kind, item_key, payload, client_ts, server_ts, deleted FROM bkt_items ORDER BY server_ts ASC")
      .all();
  }

  const rows = (queryResult && queryResult.results) ? queryResult.results : [];
  return parseRowsToDelta(rows, "d1", maxTs);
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
  await ensureD1Schema(db);
  const mutations = collectIncomingMutations(body);
  const since = Math.max(0, Number(body.since) || 0);

  if (mutations.length > 0) {
    const maxRow = await db.prepare("SELECT COALESCE(MAX(server_ts), 0) AS max_ts FROM bkt_items").first();
    let nextServerTs = Math.max(Date.now(), (Number(maxRow && maxRow.max_ts) || 0) + 1);

    const existingStmt = db.prepare("SELECT kind, item_key, client_ts, deleted FROM bkt_items");
    const existingRes = await existingStmt.all();
    const existingMap = new Map();
    for (const r of (existingRes.results || [])) {
      existingMap.set(`${r.kind}:${r.item_key}`, {
        clientTs: Number(r.client_ts) || 0,
        deleted: Number(r.deleted) === 1
      });
    }

    const statements = [];
    for (const mut of mutations) {
      const compositeKey = `${mut.kind}:${mut.key}`;
      const existing = existingMap.get(compositeKey);
      // Do not revive a tombstone unless the incoming non-deleted write is strictly newer than deletion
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

    // Batch in chunks of 50 to stay comfortably inside D1 SQL statement limits
    for (let i = 0; i < statements.length; i += 50) {
      await db.batch(statements.slice(i, i + 50));
    }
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
  return parseRowsToDelta(rows, "kv", snapshot.serverTs);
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
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const storageMode = getStorageMode(env);

    if (request.method === "GET" && path === "/") {
      return jsonResponse({
        ok: true,
        service: "BKT Cloudflare Real-Time Sync",
        storage: storageMode,
        configured: storageMode !== "none"
      });
    }

    if (!isAuthorized(request, env)) {
      return jsonResponse({ ok: false, error: "Invalid Sync Key. Check X-Sync-Key." }, 401);
    }

    if (storageMode === "none") {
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
      return jsonResponse({
        ok: false,
        error: err && err.message ? err.message : "Worker internal error"
      }, 500);
    }
  }
};
