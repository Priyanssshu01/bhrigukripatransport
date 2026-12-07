/**
 * cloud-sync.js - Real-Time Multi-Device Cloud Sync for Bhrigu Kripa Transport
 * Keeps Laptop, Phone, and Tablet in sync across all devices.
 * Uses Google Firebase Realtime Database (100% Free Tier).
 */

const BKT_CLOUD = {
  db: null,
  isInitialized: false,
  isListening: false,
  status: "idle", // 'connected', 'error', 'offline', 'disabled'

  getConfig() {
    try {
      const saved = localStorage.getItem("bkt_cloud_config");
      if (saved) return JSON.parse(saved);
    } catch (e) {}

    const appCfg = typeof getConfig === "function" ? getConfig() : DEFAULT_CONFIG;
    return appCfg.cloudSync || { enabled: false, databaseURL: "", apiKey: "", projectId: "" };
  },

  saveConfig(cfg) {
    localStorage.setItem("bkt_cloud_config", JSON.stringify(cfg));
    this.init();
  },

  init() {
    const cfg = this.getConfig();
    if (!cfg || !cfg.enabled || !cfg.databaseURL) {
      this.status = "disabled";
      this.updateStatusBadge();
      return;
    }

    try {
      if (typeof firebase === "undefined") {
        console.warn("Firebase SDK not loaded yet.");
        this.status = "error";
        this.updateStatusBadge();
        return;
      }

      // Initialize Firebase App if not already initialized
      if (!firebase.apps.length) {
        firebase.initializeApp({
          apiKey: cfg.apiKey || "bkt-public-key",
          databaseURL: cfg.databaseURL,
          projectId: cfg.projectId || "bhrigu-kripa-transport"
        });
      }

      this.db = firebase.database();
      this.isInitialized = true;
      this.status = "connected";
      this.updateStatusBadge();
      console.log("☁️ BKT Cloud Sync Connected to:", cfg.databaseURL);

      this.listen();
    } catch (err) {
      console.error("Cloud Sync init error:", err);
      this.status = "error";
      this.updateStatusBadge();
    }
  },

  listen() {
    if (!this.db || this.isListening) return;
    this.isListening = true;

    // Listen to memos in real-time
    this.db.ref("memos").on("value", (snapshot) => {
      const data = snapshot.val();
      if (!data) return;

      const cloudBilties = Object.values(data);
      let localBilties = typeof getAllBilties === "function" ? getAllBilties() : [];
      let updated = false;

      cloudBilties.forEach((cb) => {
        const cbType = cb.docType || "memo";
        const cbNo = String(cbType === "lr" ? (cb.cnNo || cb.challanNo) : cb.challanNo);
        const idx = localBilties.findIndex(lb => {
          if (lb.id === cb.id) return true;
          const lbType = lb.docType || "memo";
          if (lbType !== cbType) return false;
          const lbNo = String(lbType === "lr" ? (lb.cnNo || lb.challanNo) : lb.challanNo);
          return lbNo === cbNo;
        });
        if (idx === -1) {
          localBilties.push(cb);
          updated = true;
        } else {
          // Keep newest updatedAt
          if (new Date(cb.updatedAt || 0) > new Date(localBilties[idx].updatedAt || 0)) {
            localBilties[idx] = cb;
            updated = true;
          }
        }
      });

      if (updated) {
        localStorage.setItem(STORAGE_KEYS.BILTIES, JSON.stringify(localBilties));
        console.log("☁️ Cloud Sync: Updated local records from cloud.");

        // Refresh UI on index or history
        if (typeof renderHistoryView === "function") {
          renderHistoryView();
        }
        if (typeof updateChallanPill === "function") {
          updateChallanPill();
        }
        if (typeof showToast === "function") {
          showToast("☁️ Cloud Sync: Updated latest memos from other device!", "info");
        }
      }
    });

    // Listen to parties
    this.db.ref("parties").on("value", (snapshot) => {
      const data = snapshot.val();
      if (!data) return;
      const cloudParties = Object.values(data);
      localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(cloudParties));
      if (typeof populateAutocompleteDatalists === "function") {
        populateAutocompleteDatalists();
      }
    });

    // Listen to vehicles
    this.db.ref("vehicles").on("value", (snapshot) => {
      const data = snapshot.val();
      if (!data) return;
      const cloudVehicles = Object.values(data);
      localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(cloudVehicles));
      if (typeof populateAutocompleteDatalists === "function") {
        populateAutocompleteDatalists();
      }
    });
  },

  pushBilty(bilty) {
    if (!this.db || !this.isInitialized) return Promise.resolve(false);
    return this.db.ref(`memos/${bilty.id}`).set(bilty).catch(err => {
      console.warn("Cloud push memo error:", err);
    });
  },

  removeBilty(id) {
    if (!this.db || !this.isInitialized) return Promise.resolve(false);
    return this.db.ref(`memos/${id}`).remove().catch(err => {
      console.warn("Cloud remove memo error:", err);
    });
  },

  pushParty(party) {
    if (!this.db || !this.isInitialized || !party || !party.name) return Promise.resolve(false);
    const key = party.name.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();
    return this.db.ref(`parties/${key}`).set(party).catch(err => {
      console.warn("Cloud push party error:", err);
    });
  },

  pushVehicle(veh) {
    if (!this.db || !this.isInitialized || !veh || !veh.truckNo) return Promise.resolve(false);
    const key = veh.truckNo.replace(/[^a-zA-Z0-9]/g, "_").toUpperCase();
    return this.db.ref(`vehicles/${key}`).set(veh).catch(err => {
      console.warn("Cloud push vehicle error:", err);
    });
  },

  updateStatusBadge() {
    const badges = document.querySelectorAll("#cloud-sync-status-badge, .cloud-sync-badge");
    if (!badges || badges.length === 0) return;

    badges.forEach(badge => {
      if (this.status === "connected") {
        badge.innerHTML = `<span style="color:#16a34a; font-weight:700; font-size:11px;">🟢 Cloud Live</span>`;
        badge.title = "Real-time sync active across all devices";
      } else if (this.status === "error") {
        badge.innerHTML = `<span style="color:#dc2626; font-weight:700; font-size:11px;">🔴 Sync Error</span>`;
        badge.title = "Failed to connect to cloud database";
      } else {
        badge.innerHTML = `<span style="color:#64748b; font-weight:600; font-size:11px;">⚪ Local Storage</span>`;
        badge.title = "Saving locally on this device";
      }
    });
  }
};

// Auto initialize when DOM is loaded
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => BKT_CLOUD.init(), 300);
  });
} else {
  setTimeout(() => BKT_CLOUD.init(), 300);
}
