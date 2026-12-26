/**
 * Bhrigu Kripa Transport - Real-Time Multi-Device Cloud Sync
 * Supports:
 *   1. Cloudflare Worker + D1 / KV (Recommended, Zero-Conflict Real-Time Sync)
 *   2. Google Firebase Realtime Database (Legacy / Optional)
 */

const CLOUD_CONFIG_KEY = "bkt_cloud_config";
const CLOUD_META_KEY = "bkt_cloud_sync_meta";
const CLOUD_TOMBSTONE_KEY = "bkt_cloud_deleted_ids";
const CLOUD_PENDING_KEY = "bkt_cloud_pending_ops";
const CLOUD_SKIPPED_TS_KEY = "bkt_cloud_skipped_meta_ts";
const DEFAULT_CF_WORKER_URL = "https://bkt-sync.bhrigukripatransport-india.workers.dev";
const CLOUD_POLL_INTERVAL_MS = 5000;
const CLOUD_FETCH_TIMEOUT_MS = 10000;

const BKT_CLOUD = {
  DEFAULT_WORKER_URL: DEFAULT_CF_WORKER_URL,
  db: null,
  isInitialized: false,
  isListening: false,
  status: "disconnected", // disconnected | connecting | connected | error
  lastError: "",
  storageEngine: "", // "d1" | "kv" | "firebase" | ""
  _pollTimer: null,
  _inFlight: false,
  _lastSyncEndedAt: 0,
  _eventsBound: false,
  _lastPingState: null,

  getConfig() {
    try {
      const raw = localStorage.getItem(CLOUD_CONFIG_KEY);
      if (!raw) {
        if (typeof BKT_AUTH !== "undefined" && BKT_AUTH.isAuthenticated()) {
          return {
            enabled: true,
            provider: "cloudflare",
            workerURL: DEFAULT_CF_WORKER_URL,
            syncKey: BKT_AUTH.PIN || "0142",
            isDefaultAutoConfig: true
          };
        }
        return null;
      }
      const cfg = JSON.parse(raw);
      if (!cfg || typeof cfg !== "object") return null;
      if (!cfg.provider) {
        cfg.provider = cfg.workerURL ? "cloudflare" : (cfg.databaseURL ? "firebase" : "cloudflare");
      }
      if (cfg.workerURL) {
        cfg.workerURL = this.normalizeWorkerUrl(cfg.workerURL);
      }
      return cfg;
    } catch {
      return null;
    }
  },

  saveConfig(cfg) {
    const existing = this.getConfig() || {};
    const merged = { ...existing, ...cfg };
    if (merged.workerURL) {
      merged.workerURL = this.normalizeWorkerUrl(merged.workerURL);
    }
    if (!merged.provider) {
      merged.provider = merged.workerURL ? "cloudflare" : (merged.databaseURL ? "firebase" : "cloudflare");
    }
    localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(merged));

    // Reset cursor if Cloudflare Worker URL changed so a full initial merge runs cleanly
    const syncMeta = this._getSyncMeta();
    if (merged.provider === "cloudflare" && merged.workerURL && syncMeta.workerURL !== merged.workerURL) {
      this._saveSyncMeta({ workerURL: merged.workerURL, lastServerTime: 0 });
    }
  },

  normalizeWorkerUrl(url) {
    let cleaned = String(url || "").trim().replace(/\/+$/, "");
    if (!cleaned) return "";
    if (!/^https?:\/\//i.test(cleaned)) {
      cleaned = "https://" + cleaned;
    }
    return cleaned;
  },

  getProvider() {
    const cfg = this.getConfig();
    if (!cfg) return "cloudflare";
    if (cfg.provider) return cfg.provider;
    return cfg.databaseURL ? "firebase" : "cloudflare";
  },

  _getSyncMeta() {
    try {
      const raw = JSON.parse(localStorage.getItem(CLOUD_META_KEY) || "{}");
      return {
        workerURL: raw.workerURL || "",
        lastServerTime: Number(raw.lastServerTime) || 0
      };
    } catch {
      return { workerURL: "", lastServerTime: 0 };
    }
  },

  _saveSyncMeta(meta) {
    localStorage.setItem(CLOUD_META_KEY, JSON.stringify({
      workerURL: meta.workerURL || "",
      lastServerTime: Number(meta.lastServerTime) || 0
    }));
  },

  _getTombstones() {
    try {
      const raw = JSON.parse(localStorage.getItem(CLOUD_TOMBSTONE_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch {
      return {};
    }
  },

  _saveTombstones(map) {
    // Keep most recent 1000 tombstones to avoid unbounded growth in localStorage
    const entries = Object.entries(map || {});
    if (entries.length > 1000) {
      entries.sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0));
      map = Object.fromEntries(entries.slice(0, 1000));
    }
    localStorage.setItem(CLOUD_TOMBSTONE_KEY, JSON.stringify(map || {}));
  },

  _getSkippedTimestamps() {
    try {
      const raw = JSON.parse(localStorage.getItem(CLOUD_SKIPPED_TS_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch {
      return {};
    }
  },

  _saveSkippedTimestamps(map) {
    localStorage.setItem(CLOUD_SKIPPED_TS_KEY, JSON.stringify(map || {}));
  },

  _getPendingOps() {
    try {
      const raw = JSON.parse(localStorage.getItem(CLOUD_PENDING_KEY) || "{}");
      return {
        memos: raw.memos && typeof raw.memos === "object" ? raw.memos : {},
        deletedIds: raw.deletedIds && typeof raw.deletedIds === "object" ? raw.deletedIds : {},
        parties: raw.parties && typeof raw.parties === "object" ? raw.parties : {},
        vehicles: raw.vehicles && typeof raw.vehicles === "object" ? raw.vehicles : {},
        meta: raw.meta && typeof raw.meta === "object" ? raw.meta : {}
      };
    } catch {
      return { memos: {}, deletedIds: {}, parties: {}, vehicles: {}, meta: {} };
    }
  },

  _savePendingOps(pending) {
    localStorage.setItem(CLOUD_PENDING_KEY, JSON.stringify(pending));
  },

  _hasPendingOps(pending) {
    if (!pending) return false;
    return (
      Object.keys(pending.memos || {}).length > 0 ||
      Object.keys(pending.deletedIds || {}).length > 0 ||
      Object.keys(pending.parties || {}).length > 0 ||
      Object.keys(pending.vehicles || {}).length > 0 ||
      Object.keys(pending.meta || {}).length > 0
    );
  },

  init() {
    this._stopCloudflarePolling();
    const cfg = this.getConfig();
    if (!cfg || !cfg.enabled) {
      this.status = "disconnected";
      this.isInitialized = false;
      this.isListening = false;
      this.lastError = "";
      this.storageEngine = "";
      this.updateStatusBadge();
      return false;
    }

    const provider = this.getProvider();
    if (provider === "cloudflare") {
      if (!cfg.workerURL) {
        this.status = "disconnected";
        this.isInitialized = false;
        this.updateStatusBadge();
        return false;
      }
      this.status = "connecting";
      this.isInitialized = true;
      this.storageEngine = "cloudflare";
      this.updateStatusBadge();
      this.listen();
      return true;
    }

    // Legacy Firebase Realtime Database mode
    if (!cfg.databaseURL) {
      this.status = "disconnected";
      this.updateStatusBadge();
      return false;
    }

    try {
      this.status = "connecting";
      this.storageEngine = "firebase";
      this.updateStatusBadge();

      if (typeof firebase === "undefined") {
        console.warn("Firebase SDK not loaded yet");
        this.status = "error";
        this.lastError = "Firebase SDK not loaded";
        this.updateStatusBadge();
        return false;
      }

      if (!firebase.apps || !firebase.apps.length) {
        firebase.initializeApp({ databaseURL: cfg.databaseURL });
      }
      this.db = firebase.database();
      this.isInitialized = true;
      this.listen();
      return true;
    } catch (err) {
      console.error("Cloud Sync Init Error:", err);
      this.status = "error";
      this.lastError = err && err.message ? err.message : "Firebase init error";
      this.updateStatusBadge();
      return false;
    }
  },

  listen() {
    const provider = this.getProvider();
    if (provider === "cloudflare") {
      this.isListening = true;
      this._bindWindowEvents();
      this.syncNow();
      this._pollTimer = setInterval(() => {
        if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
        if (typeof navigator !== "undefined" && navigator.onLine === false) return;
        if (this._inFlight) return;
        this.syncNow({ background: true });
      }, CLOUD_POLL_INTERVAL_MS);
      return;
    }

    if (!this.db || this.isListening) return;
    this.isListening = true;

    this.db.ref(".info/connected").on("value", (snap) => {
      if (snap.val() === true) {
        this.status = "connected";
        this.lastError = "";
      } else if (this.status === "connected") {
        this.status = "connecting";
      }
      this.updateStatusBadge();
    });

    this.db.ref("bkt_bilties").on("value", (snap) => {
      const data = snap.val() || {};
      const cloudList = Object.values(data).filter(Boolean);
      const changed = this._mergeBilties(cloudList, []);
      this.status = "connected";
      this.updateStatusBadge();
      if (changed) this._notifyAppUpdated();
    }, (err) => {
      console.error("Cloud listen error:", err);
      this.status = "error";
      this.lastError = err && err.message ? err.message : "Firebase read error";
      this.updateStatusBadge();
    });

    this.db.ref("bkt_parties").on("value", (snap) => {
      const data = snap.val() || {};
      if (this._mergeParties(Object.values(data).filter(Boolean))) {
        this._notifyAppUpdated();
      }
    });

    this.db.ref("bkt_vehicles").on("value", (snap) => {
      const data = snap.val() || {};
      if (this._mergeVehicles(Object.values(data).filter(Boolean))) {
        this._notifyAppUpdated();
      }
    });
  },

  _stopCloudflarePolling() {
    if (this._pollTimer) {
      clearInterval(this._pollTimer);
      this._pollTimer = null;
    }
    this.isListening = false;
  },

  _bindWindowEvents() {
    if (this._eventsBound || typeof window === "undefined") return;
    this._eventsBound = true;

    const triggerFastSync = () => {
      const cfg = this.getConfig();
      if (!cfg || !cfg.enabled || this.getProvider() !== "cloudflare") return;
      if (this._inFlight) return;
      if (Date.now() - this._lastSyncEndedAt < 700) return;
      this.syncNow({ background: true });
    };

    window.addEventListener("focus", triggerFastSync);
    window.addEventListener("online", triggerFastSync);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") triggerFastSync();
      });
    }
  },

  async _cfFetch(workerURL, syncKey, path, options = {}) {
    const base = this.normalizeWorkerUrl(workerURL);
    if (!base) throw new Error("Cloudflare Worker URL missing");

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller
      ? setTimeout(() => controller.abort(), CLOUD_FETCH_TIMEOUT_MS)
      : null;

    try {
      const headers = {
        "X-Sync-Key": String(syncKey || "0142").trim(),
        ...(options.headers || {})
      };
      if (options.body && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
      }

      const resp = await fetch(`${base}${path}`, {
        method: options.method || "GET",
        headers,
        body: options.body,
        cache: "no-store",
        signal: controller ? controller.signal : undefined
      });

      const text = await resp.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { ok: false, error: `Unexpected server response (${resp.status})` };
      }

      if (!resp.ok || data.ok === false) {
        const err = new Error(data.error || `HTTP ${resp.status}`);
        err.status = resp.status;
        throw err;
      }
      return data;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  },

  async testConnection(workerURL, syncKey) {
    const ping = await this._cfFetch(workerURL, syncKey, "/ping", { method: "GET" });
    this._lastPingState = ping;
    return ping;
  },

  async syncNow(options = {}) {
    const cfg = this.getConfig();
    const overrideUrl = options.workerURL ? this.normalizeWorkerUrl(options.workerURL) : "";
    const overrideKey = options.syncKey !== undefined ? String(options.syncKey).trim() : null;

    const workerURL = overrideUrl || (cfg && cfg.workerURL) || "";
    const syncKey = overrideKey !== null ? overrideKey : ((cfg && cfg.syncKey) || "0142");

    if (!workerURL) {
      return { ok: false, error: "Cloudflare Worker URL not configured." };
    }
    if (!options.force && (!cfg || !cfg.enabled || this.getProvider() !== "cloudflare")) {
      return { ok: false, error: "Cloudflare sync is disabled." };
    }
    if (this._inFlight) {
      return { ok: true, skipped: true };
    }

    this._inFlight = true;
    if (!options.background && this.status !== "connected") {
      this.status = "connecting";
      this.updateStatusBadge();
    }

    try {
      const syncMeta = this._getSyncMeta();
      const isInitialSync = syncMeta.workerURL !== workerURL || Number(syncMeta.lastServerTime) <= 0;
      const since = isInitialSync ? 0 : Number(syncMeta.lastServerTime);
      const pending = this._getPendingOps();
      const shouldPush = isInitialSync || this._hasPendingOps(pending);

      let delta;
      if (shouldPush) {
        const payload = this._buildPushPayload(since, isInitialSync, pending);
        delta = await this._cfFetch(workerURL, syncKey, "/sync", {
          method: "POST",
          body: JSON.stringify(payload)
        });
        this._clearAcknowledgedPending(payload);
      } else {
        delta = await this._cfFetch(workerURL, syncKey, `/sync?since=${encodeURIComponent(since)}`, {
          method: "GET"
        });
      }

      const applied = this._applyCloudDelta(delta, isInitialSync);
      const newServerTime = Number(delta.serverTime) || since;
      this._saveSyncMeta({ workerURL, lastServerTime: newServerTime });

      this.status = "connected";
      this.lastError = "";
      this.storageEngine = delta.storage || "d1";
      this.updateStatusBadge();

      if (applied.changed) {
        this._notifyAppUpdated();
      }

      return {
        ok: true,
        storage: delta.storage || "d1",
        serverTime: newServerTime,
        changed: applied.changed,
        counts: {
          memos: (delta.memos || []).length,
          deleted: (delta.deletedIds || []).length,
          parties: (delta.parties || []).length,
          vehicles: (delta.vehicles || []).length
        }
      };
    } catch (err) {
      console.error("Cloudflare Sync Error:", err);
      this.status = "error";
      this.lastError = err && err.message ? err.message : "Network error";
      this.updateStatusBadge();
      return { ok: false, error: this.lastError, status: err && err.status };
    } finally {
      this._inFlight = false;
      this._lastSyncEndedAt = Date.now();
    }
  },

  _buildPushPayload(since, includeAllLocal, pending) {
    const payload = {
      since,
      memos: [],
      deletedIds: [],
      parties: [],
      vehicles: [],
      meta: {}
    };

    const memoMap = new Map();
    const deletedMap = new Map();
    const partyMap = new Map();
    const vehicleMap = new Map();

    if (includeAllLocal) {
      const tombstones = this._getTombstones();
      for (const [id, deletedAt] of Object.entries(tombstones)) {
        deletedMap.set(id, { id, deletedAt: Number(deletedAt) || Date.now() });
      }

      const localBilties = JSON.parse(localStorage.getItem("bkt_bilties") || "[]");
      for (const b of localBilties) {
        if (b && b.id) memoMap.set(String(b.id), b);
      }

      const localParties = JSON.parse(localStorage.getItem("bkt_parties") || "[]");
      for (const p of localParties) {
        const key = this._partyKey(p);
        if (key) partyMap.set(key, p);
      }

      const localVehicles = JSON.parse(localStorage.getItem("bkt_vehicles") || "[]");
      for (const v of localVehicles) {
        const key = this._vehicleKey(v);
        if (key) vehicleMap.set(key, v);
      }

      const skippedTs = this._getSkippedTimestamps();
      const skippedMemo = JSON.parse(localStorage.getItem("bkt_skipped_numbers") || "[]");
      if (skippedMemo.length > 0 || skippedTs.skipped_memo) {
        payload.meta.skipped_memo = {
          numbers: skippedMemo,
          updatedAt: Number(skippedTs.skipped_memo) || Date.now()
        };
      }
      const skippedLr = JSON.parse(localStorage.getItem("bkt_skipped_lr_numbers") || "[]");
      if (skippedLr.length > 0 || skippedTs.skipped_lr) {
        payload.meta.skipped_lr = {
          numbers: skippedLr,
          updatedAt: Number(skippedTs.skipped_lr) || Date.now()
        };
      }
    }

    // Overlay queued pending mutations so newer edits always win
    for (const [id, b] of Object.entries(pending.memos || {})) {
      if (b && b.id) {
        memoMap.set(id, b);
        deletedMap.delete(id);
      }
    }
    for (const [id, ts] of Object.entries(pending.deletedIds || {})) {
      deletedMap.set(id, { id, deletedAt: Number(ts) || Date.now() });
      memoMap.delete(id);
    }
    for (const [k, p] of Object.entries(pending.parties || {})) {
      if (p) partyMap.set(k, p);
    }
    for (const [k, v] of Object.entries(pending.vehicles || {})) {
      if (v) vehicleMap.set(k, v);
    }
    for (const [mk, mv] of Object.entries(pending.meta || {})) {
      if (mv && Array.isArray(mv.numbers)) {
        payload.meta[mk] = mv;
      }
    }

    payload.memos = Array.from(memoMap.values());
    payload.deletedIds = Array.from(deletedMap.values());
    payload.parties = Array.from(partyMap.values());
    payload.vehicles = Array.from(vehicleMap.values());
    return payload;
  },

  _clearAcknowledgedPending(sentPayload) {
    const current = this._getPendingOps();

    for (const m of (sentPayload.memos || [])) {
      const queued = current.memos[m.id];
      if (queued && this._toEpochMs(queued.updatedAt) <= this._toEpochMs(m.updatedAt)) {
        delete current.memos[m.id];
      }
    }
    for (const d of (sentPayload.deletedIds || [])) {
      const queuedTs = this._toEpochMs(current.deletedIds[d.id]);
      if (queuedTs && queuedTs <= this._toEpochMs(d.deletedAt)) {
        delete current.deletedIds[d.id];
      }
    }
    for (const p of (sentPayload.parties || [])) {
      const k = this._partyKey(p);
      const queued = k ? current.parties[k] : null;
      if (queued && this._toEpochMs(queued.updatedAt) <= this._toEpochMs(p.updatedAt)) {
        delete current.parties[k];
      }
    }
    for (const v of (sentPayload.vehicles || [])) {
      const k = this._vehicleKey(v);
      const queued = k ? current.vehicles[k] : null;
      if (queued && this._toEpochMs(queued.updatedAt) <= this._toEpochMs(v.updatedAt)) {
        delete current.vehicles[k];
      }
    }
    for (const [mk, sentMeta] of Object.entries(sentPayload.meta || {})) {
      const queuedMeta = current.meta[mk];
      if (queuedMeta && this._toEpochMs(queuedMeta.updatedAt) <= this._toEpochMs(sentMeta.updatedAt)) {
        delete current.meta[mk];
      }
    }

    this._savePendingOps(current);
  },

  _toEpochMs(val, fallback = 0) {
    if (typeof val === "number") return Number.isFinite(val) ? val : fallback;
    if (!val) return fallback;
    const num = Number(val);
    if (Number.isFinite(num)) return num;
    const parsed = Date.parse(String(val));
    return Number.isFinite(parsed) ? parsed : fallback;
  },

  _normalizeDocType(doc) {
    const dt = String((doc && doc.docType) || "").trim().toLowerCase();
    if (dt === "lr" || (!dt && doc && doc.cnNo && !doc.challanNo)) return "lr";
    return "memo";
  },

  _applyCloudDelta(delta, isInitialSync) {
    let changed = false;
    if (this._mergeBilties(delta.memos || [], delta.deletedIds || [])) changed = true;
    if (this._mergeParties(delta.parties || [])) changed = true;
    if (this._mergeVehicles(delta.vehicles || [])) changed = true;
    if (this._mergeMeta(delta.meta || {}, isInitialSync)) changed = true;
    return { changed };
  },

  _mergeBilties(cloudMemos, deletedIds) {
    const rawBefore = localStorage.getItem("bkt_bilties") || "[]";
    let localBilties = [];
    try {
      localBilties = JSON.parse(rawBefore);
      if (!Array.isArray(localBilties)) localBilties = [];
    } catch {
      localBilties = [];
    }

    const tombstones = this._getTombstones();
    let tombstonesDirty = false;
    let listChanged = false;

    // 1. Apply tombstones
    for (const del of (deletedIds || [])) {
      const id = typeof del === "string" ? del : (del && del.id ? String(del.id) : "");
      if (!id) continue;
      const deletedAt = typeof del === "object" && del ? this._toEpochMs(del.deletedAt, Date.now()) : Date.now();
      if (!tombstones[id] || deletedAt > tombstones[id]) {
        tombstones[id] = deletedAt;
        tombstonesDirty = true;
      }
      const beforeLen = localBilties.length;
      localBilties = localBilties.filter((lb) => {
        if (!lb || lb.id !== id) return true;
        const lbTs = this._toEpochMs(lb.updatedAt) || this._toEpochMs(lb.createdAt);
        return lbTs > tombstones[id];
      });
      if (localBilties.length !== beforeLen) listChanged = true;
    }

    // 2. Apply incoming memos
    for (const cb of (cloudMemos || [])) {
      if (!cb || !cb.id) continue;
      const cbTs = this._toEpochMs(cb.updatedAt) || this._toEpochMs(cb.createdAt);
      if (tombstones[cb.id] && cbTs <= tombstones[cb.id]) continue;

      const cbType = this._normalizeDocType(cb);
      const existingIdx = localBilties.findIndex((lb) => {
        if (!lb) return false;
        if (lb.id === cb.id) return true;
        const lbType = this._normalizeDocType(lb);
        if (lbType !== cbType) return false;
        if (cbType === "lr" && cb.cnNo && Number(lb.cnNo) === Number(cb.cnNo)) return true;
        if (cbType !== "lr" && cb.challanNo && Number(lb.challanNo) === Number(cb.challanNo)) return true;
        return false;
      });

      if (existingIdx >= 0) {
        const localItem = localBilties[existingIdx];
        const localTs = this._toEpochMs(localItem.updatedAt) || this._toEpochMs(localItem.createdAt);
        if (cbTs > localTs || (cbTs === localTs && JSON.stringify(localItem) !== JSON.stringify(cb))) {
          localBilties[existingIdx] = cb;
          listChanged = true;
        }
      } else {
        localBilties.push(cb);
        listChanged = true;
      }
    }

    if (tombstonesDirty) {
      this._saveTombstones(tombstones);
    }

    if (listChanged) {
      localBilties.sort((a, b) => this._toEpochMs(b.createdAt) - this._toEpochMs(a.createdAt));
      localStorage.setItem("bkt_bilties", JSON.stringify(localBilties));
    }

    return listChanged;
  },

  _partyKey(p) {
    if (!p) return "";
    if (p.name) return String(p.name).trim().toUpperCase();
    return p.id ? String(p.id) : "";
  },

  _vehicleKey(v) {
    if (!v) return "";
    const raw = v.truckNo || v.vehicleNo || v.number || v.id || "";
    return String(raw).trim().toUpperCase().replace(/[^A-Z0-9]/g, "") || String(v.id || "");
  },

  _mergeParties(cloudParties) {
    if (!Array.isArray(cloudParties) || !cloudParties.length) return false;
    let localParties = [];
    try {
      localParties = JSON.parse(localStorage.getItem("bkt_parties") || "[]");
      if (!Array.isArray(localParties)) localParties = [];
    } catch {
      localParties = [];
    }

    let changed = false;
    for (const cp of cloudParties) {
      const cpKey = this._partyKey(cp);
      if (!cpKey) continue;
      const idx = localParties.findIndex((lp) => {
        if (!lp) return false;
        if (cp.id && lp.id === cp.id) return true;
        return this._partyKey(lp) === cpKey;
      });
      if (idx >= 0) {
        const localTs = this._toEpochMs(localParties[idx].updatedAt) || this._toEpochMs(localParties[idx].createdAt);
        const cpTs = this._toEpochMs(cp.updatedAt) || this._toEpochMs(cp.createdAt);
        if (cpTs >= localTs && JSON.stringify(localParties[idx]) !== JSON.stringify(cp)) {
          localParties[idx] = cp;
          changed = true;
        }
      } else {
        localParties.push(cp);
        changed = true;
      }
    }

    if (changed) {
      localStorage.setItem("bkt_parties", JSON.stringify(localParties));
    }
    return changed;
  },

  _mergeVehicles(cloudVehicles) {
    if (!Array.isArray(cloudVehicles) || !cloudVehicles.length) return false;
    let localVehicles = [];
    try {
      localVehicles = JSON.parse(localStorage.getItem("bkt_vehicles") || "[]");
      if (!Array.isArray(localVehicles)) localVehicles = [];
    } catch {
      localVehicles = [];
    }

    let changed = false;
    for (const cv of cloudVehicles) {
      const cvKey = this._vehicleKey(cv);
      if (!cvKey) continue;
      const idx = localVehicles.findIndex((lv) => {
        if (!lv) return false;
        if (cv.id && lv.id === cv.id) return true;
        return this._vehicleKey(lv) === cvKey;
      });
      if (idx >= 0) {
        const localTs = this._toEpochMs(localVehicles[idx].updatedAt) || this._toEpochMs(localVehicles[idx].createdAt);
        const cvTs = this._toEpochMs(cv.updatedAt) || this._toEpochMs(cv.createdAt);
        if (cvTs >= localTs && JSON.stringify(localVehicles[idx]) !== JSON.stringify(cv)) {
          localVehicles[idx] = cv;
          changed = true;
        }
      } else {
        localVehicles.push(cv);
        changed = true;
      }
    }

    if (changed) {
      localStorage.setItem("bkt_vehicles", JSON.stringify(localVehicles));
    }
    return changed;
  },

  _normalizeSkippedList(list) {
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
  },

  _mergeMeta(metaObj, isInitialSync) {
    if (!metaObj || typeof metaObj !== "object") return false;
    const skippedTs = this._getSkippedTimestamps();
    let changed = false;

    const specs = [
      { metaKey: "skipped_memo", storageKey: "bkt_skipped_numbers" },
      { metaKey: "skipped_lr", storageKey: "bkt_skipped_lr_numbers" }
    ];

    for (const spec of specs) {
      const incoming = metaObj[spec.metaKey];
      if (!incoming || !Array.isArray(incoming.numbers)) continue;
      const inTs = Number(incoming.updatedAt) || 0;
      const localTs = Number(skippedTs[spec.metaKey]) || 0;
      if (inTs > localTs || (isInitialSync && localTs === 0)) {
        const normalized = this._normalizeSkippedList(incoming.numbers);
        const currentStr = localStorage.getItem(spec.storageKey) || "[]";
        const nextStr = JSON.stringify(normalized);
        if (currentStr !== nextStr) {
          localStorage.setItem(spec.storageKey, nextStr);
          changed = true;
        }
        skippedTs[spec.metaKey] = inTs || Date.now();
      }
    }

    if (changed || Object.keys(metaObj).length > 0) {
      this._saveSkippedTimestamps(skippedTs);
    }
    return changed;
  },

  _notifyAppUpdated() {
    if (typeof window === "undefined") return;
    if (typeof window.renderHistoryTable === "function") window.renderHistoryTable();
    if (typeof window.updateChallanPill === "function") window.updateChallanPill();
    if (typeof window.populateAutocompleteDatalists === "function") window.populateAutocompleteDatalists();
    if (typeof window.updateChallanWarningHint === "function") window.updateChallanWarningHint();
    if (typeof window.refreshNumbersAfterCloudSync === "function") window.refreshNumbersAfterCloudSync();
  },

  pushBilty(bilty) {
    if (!bilty || !bilty.id) return;
    const cfg = this.getConfig();
    if (!cfg || !cfg.enabled) return;

    const docToPush = {
      ...bilty,
      updatedAt: bilty.updatedAt || new Date().toISOString()
    };

    if (this.getProvider() === "cloudflare") {
      const tombstones = this._getTombstones();
      if (tombstones[docToPush.id]) {
        delete tombstones[docToPush.id];
        this._saveTombstones(tombstones);
      }
      const pending = this._getPendingOps();
      delete pending.deletedIds[docToPush.id];
      pending.memos[docToPush.id] = docToPush;
      this._savePendingOps(pending);
      this.syncNow({ background: true });
      return;
    }

    if (!this.isInitialized || !this.db) return;
    this.db.ref(`bkt_bilties/${docToPush.id}`).set(docToPush).catch(e => console.error("Cloud push bilty error:", e));
  },

  removeBilty(id) {
    if (!id) return;
    const now = Date.now();
    const tombstones = this._getTombstones();
    tombstones[id] = now;
    this._saveTombstones(tombstones);

    const cfg = this.getConfig();
    if (!cfg || !cfg.enabled) return;

    if (this.getProvider() === "cloudflare") {
      const pending = this._getPendingOps();
      delete pending.memos[id];
      pending.deletedIds[id] = now;
      this._savePendingOps(pending);
      this.syncNow({ background: true });
      return;
    }

    if (!this.isInitialized || !this.db) return;
    this.db.ref(`bkt_bilties/${id}`).remove().catch(e => console.error("Cloud delete error:", e));
  },

  pushParty(party) {
    if (!party) return;
    const cfg = this.getConfig();
    if (!cfg || !cfg.enabled) return;

    const entry = { ...party, updatedAt: Date.now() };
    const key = this._partyKey(entry);
    if (!key) return;

    if (this.getProvider() === "cloudflare") {
      const pending = this._getPendingOps();
      pending.parties[key] = entry;
      this._savePendingOps(pending);
      this.syncNow({ background: true });
      return;
    }

    if (!this.isInitialized || !this.db) return;
    const fbKey = key.replace(/[.#$\[\]\/]/g, "_");
    this.db.ref(`bkt_parties/${fbKey}`).set(entry).catch(e => console.error("Cloud push party error:", e));
  },

  pushVehicle(veh) {
    if (!veh) return;
    const cfg = this.getConfig();
    if (!cfg || !cfg.enabled) return;

    const entry = { ...veh, updatedAt: Date.now() };
    const key = this._vehicleKey(entry);
    if (!key) return;

    if (this.getProvider() === "cloudflare") {
      const pending = this._getPendingOps();
      pending.vehicles[key] = entry;
      this._savePendingOps(pending);
      this.syncNow({ background: true });
      return;
    }

    if (!this.isInitialized || !this.db) return;
    const fbKey = key.replace(/[.#$\[\]\/]/g, "_");
    this.db.ref(`bkt_vehicles/${fbKey}`).set(entry).catch(e => console.error("Cloud push vehicle error:", e));
  },

  pushSkippedNumbers(docType, numbers) {
    const metaKey = String(docType || "").trim().toLowerCase() === "lr" ? "skipped_lr" : "skipped_memo";
    const now = Date.now();
    const skippedTs = this._getSkippedTimestamps();
    skippedTs[metaKey] = now;
    this._saveSkippedTimestamps(skippedTs);

    const cfg = this.getConfig();
    if (!cfg || !cfg.enabled || this.getProvider() !== "cloudflare") return;

    const pending = this._getPendingOps();
    pending.meta[metaKey] = {
      numbers: this._normalizeSkippedList(numbers),
      updatedAt: now
    };
    this._savePendingOps(pending);
    this.syncNow({ background: true });
  },

  updateStatusBadge() {
    const els = document.querySelectorAll(".cloud-sync-badge, #cloud-sync-status-badge");
    const isCloudflare = this.getProvider() === "cloudflare";
    const engineLabel = this.storageEngine === "d1"
      ? "D1"
      : (this.storageEngine === "kv" ? "KV" : "CF");
    const titleText = this.lastError ? this.lastError : (isCloudflare ? `Cloudflare Worker (${engineLabel})` : "Firebase RTDB");

    els.forEach((el) => {
      el.setAttribute("title", titleText);
      if (this.status === "connected") {
        el.innerHTML = isCloudflare
          ? `<span style="color:#16a34a; font-weight:600;">🟢 Cloudflare Live (${engineLabel})</span>`
          : `<span style="color:#16a34a; font-weight:600;">🟢 Cloud Synced</span>`;
      } else if (this.status === "connecting") {
        el.innerHTML = `<span style="color:#d97706; font-weight:600;">🟡 Syncing...</span>`;
      } else if (this.status === "error") {
        el.innerHTML = `<span style="color:#dc2626; font-weight:600;">🔴 Sync Error</span>`;
      } else {
        el.innerHTML = `<span style="color:#64748b; font-weight:600;">⚪ Local Storage</span>`;
      }
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  BKT_CLOUD.init();
});

if (typeof window !== "undefined") {
  window.addEventListener("bkt:authenticated", () => {
    if (!BKT_CLOUD.isInitialized) {
      BKT_CLOUD.init();
    }
  });
}
