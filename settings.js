/**
 * settings.js - Company Settings, Challan Counter, Logo management, and Backup/Restore logic
 * Bhrigu Kripa Transport
 */

let activeConfig = {};
let customLogoBase64 = null;

document.addEventListener("DOMContentLoaded", () => {
  loadSettingsUI();
  setupSettingsEventListeners();
});

function loadSettingsUI() {
  activeConfig = getConfig();

  document.getElementById("cfg-company-name").value = activeConfig.companyName || "";
  document.getElementById("cfg-memo-title").value = activeConfig.memoTitle || "";
  document.getElementById("cfg-tagline-1").value = (activeConfig.taglines && activeConfig.taglines[0]) || "";
  document.getElementById("cfg-tagline-2").value = (activeConfig.taglines && activeConfig.taglines[1]) || "";
  document.getElementById("cfg-tagline-3").value = (activeConfig.taglines && activeConfig.taglines[2]) || "";
  document.getElementById("cfg-head-office").value = activeConfig.headOffice || "";
  document.getElementById("cfg-branch-office").value = activeConfig.branchOffice || "";
  document.getElementById("cfg-gstin").value = activeConfig.gstin || "";
  document.getElementById("cfg-phones").value = (activeConfig.phones || []).join(", ");
  document.getElementById("cfg-email").value = activeConfig.email || "bhrigukripatransport.india@gmail.com";
  document.getElementById("cfg-website").value = activeConfig.website || "https://bhrigukripatransport.com/";
  document.getElementById("cfg-bank-details").value = activeConfig.bankDetails || "";

  const highlightBankSelect = document.getElementById("cfg-highlight-bank-box");
  if (highlightBankSelect) {
    highlightBankSelect.value = (activeConfig.highlightBankBox !== false) ? "true" : "false";
  }
  
  // Memo & LR Shared Serial Counter
  const sharedStart = activeConfig.startingChallanNo || 101;
  const sharedNext = getNextChallanNumber();
  document.getElementById("cfg-starting-challan").value = sharedStart;
  document.getElementById("cfg-next-calculated-number").textContent = sharedNext;

  // LR Counter & Terms
  const startingLrInput = document.getElementById("cfg-starting-lr");
  if (startingLrInput) startingLrInput.value = sharedStart;
  const nextLrSpan = document.getElementById("cfg-next-lr-number");
  if (nextLrSpan) nextLrSpan.textContent = sharedNext;

  const lrPrintTermsSelect = document.getElementById("cfg-lr-print-terms");
  if (lrPrintTermsSelect) lrPrintTermsSelect.value = activeConfig.lrPrintTerms || "bottom";

  const lrTermsText = document.getElementById("cfg-lr-terms-text");
  if (lrTermsText) lrTermsText.value = activeConfig.lrTermsText || DEFAULT_CONFIG.lrTermsText;

  // Logo & Print Mode
  const logoModeSelect = document.getElementById("cfg-logo-print-mode");
  if (logoModeSelect) logoModeSelect.value = activeConfig.logoPrintMode || "color";

  const logoPreview = document.getElementById("cfg-logo-preview");
  if (activeConfig.logoPath) {
    logoPreview.src = activeConfig.logoPath;
  }
  checkLogoResolution(logoPreview);

  // Cloud Sync
  if (typeof BKT_CLOUD !== "undefined") {
    const cloudCfg = BKT_CLOUD.getConfig() || {};
    const providerSelect = document.getElementById("cloud-provider");
    const cfUrlInput = document.getElementById("cloud-cf-url");
    const cfKeyInput = document.getElementById("cloud-cf-key");
    const urlInput = document.getElementById("cloud-db-url");

    const activeProvider = cloudCfg.provider || (cloudCfg.databaseURL && !cloudCfg.workerURL ? "firebase" : "cloudflare");
    if (providerSelect) {
      providerSelect.value = activeProvider;
    }
    if (cfUrlInput) {
      cfUrlInput.value = cloudCfg.workerURL || BKT_CLOUD.DEFAULT_WORKER_URL || "";
    }
    if (cfKeyInput) {
      cfKeyInput.value = cloudCfg.syncKey || "0142";
    }
    if (urlInput && cloudCfg.databaseURL) {
      urlInput.value = cloudCfg.databaseURL;
    }
    toggleCloudProviderPanels(activeProvider);
  }

  renderSkippedNumbersTable();
}

function checkLogoResolution(imgElement) {
  const warningElem = document.getElementById("cfg-logo-res-warning");
  const dimElem = document.getElementById("cfg-logo-dimensions");
  if (!imgElement || !warningElem) return;

  const check = () => {
    const w = imgElement.naturalWidth;
    const h = imgElement.naturalHeight;
    if (w && h) {
      if (dimElem) dimElem.textContent = `${w} × ${h} px`;
      if (w < 300) {
        warningElem.style.display = "inline-flex";
      } else {
        warningElem.style.display = "none";
      }
    }
  };

  if (imgElement.complete && imgElement.naturalWidth > 0) {
    check();
  } else {
    imgElement.onload = check;
  }
}

function setupSettingsEventListeners() {
  // Reset Company Profile to Defaults
  const btnResetDefaults = document.getElementById("btn-reset-company-defaults");
  if (btnResetDefaults) {
    btnResetDefaults.addEventListener("click", () => {
      const confirmed = confirm(
        "Reset company profile (name, addresses, GSTIN, phone numbers, email, website, bank details) to official defaults?\n\n" +
        "This will NOT touch your saved bilties, history, or challan counter."
      );
      if (confirmed) {
        if (typeof resetCompanyProfileToDefaults === "function") {
          resetCompanyProfileToDefaults();
          loadSettingsUI();
          showToast("Company profile reset to defaults successfully!", "success");
        }
      }
    });
  }

  // Save Company Profile
  document.getElementById("btn-save-company-settings").addEventListener("click", () => {
    activeConfig.companyName = document.getElementById("cfg-company-name").value.trim();
    activeConfig.memoTitle = document.getElementById("cfg-memo-title").value.trim();
    activeConfig.taglines = [
      document.getElementById("cfg-tagline-1").value.trim(),
      document.getElementById("cfg-tagline-2").value.trim(),
      document.getElementById("cfg-tagline-3").value.trim()
    ];
    activeConfig.headOffice = document.getElementById("cfg-head-office").value.trim();
    activeConfig.branchOffice = document.getElementById("cfg-branch-office").value.trim();
    activeConfig.gstin = document.getElementById("cfg-gstin").value.trim().toUpperCase();
    
    const phoneInput = document.getElementById("cfg-phones").value;
    activeConfig.phones = phoneInput.split(",").map(p => p.trim()).filter(Boolean);
    activeConfig.email = document.getElementById("cfg-email").value.trim();
    activeConfig.website = document.getElementById("cfg-website").value.trim();
    activeConfig.bankDetails = document.getElementById("cfg-bank-details").value.trim();
    activeConfig.logoPrintMode = document.getElementById("cfg-logo-print-mode").value;

    const highlightBankSelect = document.getElementById("cfg-highlight-bank-box");
    if (highlightBankSelect) {
      activeConfig.highlightBankBox = (highlightBankSelect.value === "true");
    }

    if (customLogoBase64) {
      activeConfig.logoPath = customLogoBase64;
    }

    if (saveConfig(activeConfig)) {
      showToast("Company profile saved successfully!", "success");
    } else {
      showToast("Error saving profile.", "error");
    }
  });

  // Logo file upload
  document.getElementById("cfg-logo-file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        customLogoBase64 = event.target.result;
        const preview = document.getElementById("cfg-logo-preview");
        preview.src = customLogoBase64;
        checkLogoResolution(preview);
      };
      reader.readAsDataURL(file);
    }
  });

  // Reset logo to default
  document.getElementById("btn-reset-logo").addEventListener("click", () => {
    customLogoBase64 = "assets/logo.png";
    activeConfig.logoPath = "assets/logo.png";
    const preview = document.getElementById("cfg-logo-preview");
    preview.src = "assets/logo.png";
    document.getElementById("cfg-logo-file").value = "";
    checkLogoResolution(preview);
    showToast("Reset to default logo. Click Save to apply.", "info");
  });

  // Save Starting Challan Counter (Shared Serial for Memo & LR)
  document.getElementById("btn-save-counter-settings").addEventListener("click", () => {
    const val = parseInt(document.getElementById("cfg-starting-challan").value, 10);
    if (isNaN(val) || val <= 0) {
      alert("Please enter a valid starting number greater than 0");
      return;
    }
    activeConfig.startingChallanNo = val;
    activeConfig.startingLrNo = val;
    saveConfig(activeConfig);
    const nextShared = getNextChallanNumber();
    document.getElementById("cfg-next-calculated-number").textContent = nextShared;
    const lrStartIn = document.getElementById("cfg-starting-lr");
    if (lrStartIn) lrStartIn.value = val;
    const lrNextSpan = document.getElementById("cfg-next-lr-number");
    if (lrNextSpan) lrNextSpan.textContent = nextShared;
    showToast("Shared starting serial number updated for FM & LR!", "success");
  });

  // Save LR Configuration
  const btnSaveLr = document.getElementById("btn-save-lr-settings");
  if (btnSaveLr) {
    btnSaveLr.addEventListener("click", () => {
      const lrVal = parseInt(document.getElementById("cfg-starting-lr").value, 10);
      if (isNaN(lrVal) || lrVal <= 0) {
        alert("Please enter a valid starting Serial / CN number greater than 0");
        return;
      }
      activeConfig.startingChallanNo = lrVal;
      activeConfig.startingLrNo = lrVal;
      activeConfig.lrPrintTerms = document.getElementById("cfg-lr-print-terms").value;
      activeConfig.lrTermsText = document.getElementById("cfg-lr-terms-text").value;
      saveConfig(activeConfig);
      const nextShared = getNextLrNumber();
      const memoStartIn = document.getElementById("cfg-starting-challan");
      if (memoStartIn) memoStartIn.value = lrVal;
      document.getElementById("cfg-next-calculated-number").textContent = nextShared;
      document.getElementById("cfg-next-lr-number").textContent = nextShared;
      showToast("Lorry Receipt & shared serial configuration saved!", "success");
    });
  }

  // Backup JSON
  document.getElementById("btn-backup-json").addEventListener("click", () => {
    exportFullBackupJSON();
    showToast("Backup JSON file downloaded.", "success");
  });

  // Restore JSON
  document.getElementById("file-restore-json").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const mode = confirm("Do you want to MERGE this backup with your existing data?\n\nClick 'OK' to Merge without deleting existing records.\nClick 'Cancel' to Overwrite everything completely.") ? "merge" : "overwrite";
        
        restoreBackupJSON(parsed, mode);
        showToast("Database restored successfully!", "success");
        setTimeout(() => location.reload(), 1200);
      } catch (err) {
        alert("Failed to restore backup: " + err.message);
      }
    };
    reader.readAsText(file);
  });

  // Clear all data
  document.getElementById("btn-clear-all-data").addEventListener("click", () => {
    const text = prompt("WARNING: This will permanently delete all saved bilties from this browser.\n\nTo confirm, type 'DELETE' below:");
    if (text === "DELETE") {
      localStorage.removeItem(STORAGE_KEYS.BILTIES);
      localStorage.removeItem(STORAGE_KEYS.SKIPPED_NUMBERS);
      localStorage.removeItem(STORAGE_KEYS.SKIPPED_LR_NUMBERS);
      localStorage.removeItem(STORAGE_KEYS.PARTIES);
      localStorage.removeItem(STORAGE_KEYS.VEHICLES);
      showToast("All documents and records have been wiped.", "info");
      setTimeout(() => location.reload(), 1200);
    } else if (text !== null) {
      alert("Confirmation mismatch. Nothing was deleted.");
    }
  });

  const providerSelect = document.getElementById("cloud-provider");
  if (providerSelect) {
    providerSelect.addEventListener("change", (e) => {
      toggleCloudProviderPanels(e.target.value);
    });
  }

  const btnToggleCfKey = document.getElementById("btn-toggle-cf-key");
  if (btnToggleCfKey) {
    btnToggleCfKey.addEventListener("click", () => {
      const cfKeyInput = document.getElementById("cloud-cf-key");
      if (!cfKeyInput) return;
      const isHidden = cfKeyInput.type === "password";
      cfKeyInput.type = isHidden ? "text" : "password";
      btnToggleCfKey.textContent = isHidden ? "🙈 Hide" : "👁️ Show";
    });
  }

  const btnCopyWorker = document.getElementById("btn-copy-worker-code");
  if (btnCopyWorker) {
    btnCopyWorker.addEventListener("click", async () => {
      const setFeedback = (msg, isErr) => setCloudSyncFeedback(msg, isErr);
      try {
        const resp = await fetch("cloudflare-sync-worker.js?v=2.2.0", { cache: "no-store" });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const code = await resp.text();
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(code);
        } else {
          const ta = document.createElement("textarea");
          ta.value = code;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        showToast("✅ Cloudflare Worker code copied! Paste in Edit Code.", "success");
        setFeedback("✅ Worker code copied to clipboard! Now paste it into Cloudflare Worker → Edit Code and click Deploy.", false);
      } catch (err) {
        setFeedback("Open admin/cloudflare-sync-worker.js directly from GitHub/folder if clipboard copy is blocked on local file://.", true);
        showToast("Could not auto-fetch worker file locally.", "info");
      }
    });
  }

  // Cloud Sync Connect / Save
  const btnSaveCloud = document.getElementById("btn-save-cloud-sync");
  if (btnSaveCloud) {
    btnSaveCloud.addEventListener("click", async () => {
      const provider = providerSelect ? providerSelect.value : "cloudflare";
      if (typeof BKT_CLOUD === "undefined") return;

      if (provider === "cloudflare") {
        const rawUrl = (document.getElementById("cloud-cf-url").value || "").trim();
        const syncKey = (document.getElementById("cloud-cf-key").value || "").trim() || "0142";
        if (!rawUrl) {
          alert("Please enter your Cloudflare Worker URL (e.g. https://bkt-sync.your-subdomain.workers.dev)");
          return;
        }
        const workerURL = BKT_CLOUD.normalizeWorkerUrl(rawUrl);
        document.getElementById("cloud-cf-url").value = workerURL;

        const origLabel = btnSaveCloud.textContent;
        btnSaveCloud.disabled = true;
        btnSaveCloud.textContent = "Connecting...";
        setCloudSyncFeedback("🟡 Testing Cloudflare Worker connection...", false);

        try {
          await BKT_CLOUD.testConnection(workerURL, syncKey);
          BKT_CLOUD.saveConfig({
            enabled: true,
            provider: "cloudflare",
            workerURL,
            syncKey
          });
          const res = await BKT_CLOUD.syncNow({ force: true });
          if (!res.ok) {
            throw new Error(res.error || "Sync verification failed");
          }
          BKT_CLOUD.init();
          const engine = (res.storage || "d1").toUpperCase();
          const c = res.counts || {};
          const summary = `✅ Connected via Cloudflare ${engine}! Synced ${c.memos || 0} memos/LRs, ${c.parties || 0} parties, ${c.vehicles || 0} vehicles.`;
          setCloudSyncFeedback(summary, false);
          showToast(`☁️ Cloudflare ${engine} Live Sync Enabled!`, "success");
        } catch (err) {
          setCloudSyncFeedback("❌ " + (err && err.message ? err.message : "Failed to connect"), true);
          showToast("Cloudflare connection failed: " + (err && err.message ? err.message : "Error"), "error");
        } finally {
          btnSaveCloud.disabled = false;
          btnSaveCloud.textContent = origLabel;
        }
        return;
      }

      const url = (document.getElementById("cloud-db-url").value || "").trim();
      if (!url) {
        alert("Please enter your Firebase Database URL (e.g. https://your-project-default-rtdb.firebaseio.com)");
        return;
      }
      BKT_CLOUD.saveConfig({
        enabled: true,
        provider: "firebase",
        databaseURL: url
      });
      showToast("☁️ Cloud Sync enabled! Connecting...", "success");
      setTimeout(() => location.reload(), 1000);
    });
  }

  // Cloud Sync Manual Refresh
  const btnSyncNow = document.getElementById("btn-sync-now-cloud");
  if (btnSyncNow) {
    btnSyncNow.addEventListener("click", async () => {
      if (typeof BKT_CLOUD === "undefined") return;
      const rawUrl = (document.getElementById("cloud-cf-url").value || "").trim();
      const syncKey = (document.getElementById("cloud-cf-key").value || "").trim() || "0142";
      const orig = btnSyncNow.textContent;
      btnSyncNow.disabled = true;
      btnSyncNow.textContent = "Syncing...";
      setCloudSyncFeedback("🟡 Syncing with Cloudflare...", false);

      try {
        const res = await BKT_CLOUD.syncNow({
          force: true,
          workerURL: rawUrl || undefined,
          syncKey
        });
        if (!res.ok) throw new Error(res.error || "Sync failed");
        const engine = (res.storage || "d1").toUpperCase();
        const c = res.counts || {};
        setCloudSyncFeedback(`✅ Synced (${engine}) at ${new Date().toLocaleTimeString()}: ${c.memos || 0} delta records.`, false);
        showToast("✅ Cloudflare sync complete!", "success");
      } catch (err) {
        setCloudSyncFeedback("❌ " + (err && err.message ? err.message : "Sync failed"), true);
        showToast("Sync failed: " + (err && err.message ? err.message : "Error"), "error");
      } finally {
        btnSyncNow.disabled = false;
        btnSyncNow.textContent = orig;
      }
    });
  }

  // Cloud Sync Disconnect
  const btnDisconnectCloud = document.getElementById("btn-disconnect-cloud");
  if (btnDisconnectCloud) {
    btnDisconnectCloud.addEventListener("click", () => {
      if (confirm("Disable multi-device cloud sync? Your local bilties will remain safe on this device.")) {
        if (typeof BKT_CLOUD !== "undefined") {
          BKT_CLOUD.saveConfig({ enabled: false });
          BKT_CLOUD.init();
          setCloudSyncFeedback("⚪ Cloud sync disabled. Running in local storage mode.", false);
          showToast("Cloud sync disabled. Operating in local mode.", "info");
        }
      }
    });
  }
}

function renderSkippedNumbersTable() {
  const tbody = document.getElementById("skipped-table-body");
  if (!tbody) return;

  const memoSkipped = getSkippedNumbers().map(s => ({ ...s, docType: "memo" }));
  const lrSkipped = getSkippedLrNumbers().map(s => ({ ...s, docType: "lr" }));
  const allSkipped = [...memoSkipped, ...lrSkipped];

  if (allSkipped.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No manually skipped numbers recorded.</td></tr>`;
    return;
  }

  tbody.innerHTML = allSkipped.map(item => {
    const isLr = item.docType === "lr";
    const badgeClass = isLr ? "badge-lr" : "badge-memo";
    const label = isLr ? "Lorry Receipt" : "Freight Memo";
    return `
      <tr>
        <td><span class="badge ${badgeClass}">${label}</span></td>
        <td><strong># ${item.number}</strong></td>
        <td>${escapeHtml(item.date || '')}</td>
        <td>${escapeHtml(item.reason || 'Physical pad')}</td>
        <td>
          <button type="button" class="btn btn-sm btn-danger" onclick="handleRemoveSkippedNumber(${item.number}, '${item.docType}')">
            Remove
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

function handleRemoveSkippedNumber(num, docType = "memo") {
  const label = docType === "lr" ? "CN No." : "Challan No.";
  if (confirm(`Remove ${label} ${num} from skipped list? It can now be used again.`)) {
    removeSkippedNumber(num, docType);
    renderSkippedNumbersTable();
    document.getElementById("cfg-next-calculated-number").textContent = getNextChallanNumber();
    const nextLr = document.getElementById("cfg-next-lr-number");
    if (nextLr) nextLr.textContent = getNextLrNumber();
    showToast(`Removed ${label} #${num} from skipped list.`, "info");
  }
}

function openMarkManualModal() {
  const modal = document.getElementById("modal-mark-manual");
  const typeSelect = document.getElementById("manual-skip-type");
  const docType = typeSelect ? typeSelect.value : "memo";
  const nextNo = docType === "lr" ? getNextLrNumber() : getNextChallanNumber();
  const numInput = document.getElementById("manual-skip-number");
  if (numInput) numInput.value = nextNo;
  const reasonInput = document.getElementById("manual-skip-reason");
  if (reasonInput) reasonInput.value = "Written on physical pad";
  if (modal) modal.classList.add("active");
}

function submitMarkManualInSettings() {
  const typeSelect = document.getElementById("manual-skip-type");
  const docType = typeSelect ? typeSelect.value : "memo";
  const numInput = document.getElementById("manual-skip-number");
  const reasonInput = document.getElementById("manual-skip-reason");
  const num = parseInt(numInput.value, 10);
  const reason = reasonInput.value.trim() || "Used on physical pad";

  if (isNaN(num) || num <= 0) {
    alert("Please enter a valid number");
    return;
  }

  try {
    markNumberAsUsedManually(num, reason, docType);
    closeModal("modal-mark-manual");
    const label = docType === "lr" ? "CN No." : "Challan No.";
    showToast(`${label} ${num} skipped.`, "success");
    renderSkippedNumbersTable();
    document.getElementById("cfg-next-calculated-number").textContent = getNextChallanNumber();
    const nextLr = document.getElementById("cfg-next-lr-number");
    if (nextLr) nextLr.textContent = getNextLrNumber();
  } catch (e) {
    alert(e.message);
  }
}

function closeModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.remove("active");
}

function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function toggleCloudProviderPanels(provider) {
  const cfPanel = document.getElementById("cloud-panel-cloudflare");
  const fbPanel = document.getElementById("cloud-panel-firebase");
  const btnSyncNow = document.getElementById("btn-sync-now-cloud");
  const isCf = provider !== "firebase";
  if (cfPanel) cfPanel.style.display = isCf ? "block" : "none";
  if (fbPanel) fbPanel.style.display = isCf ? "none" : "block";
  if (btnSyncNow) btnSyncNow.style.display = isCf ? "inline-flex" : "none";
}

function setCloudSyncFeedback(message, isError = false) {
  const el = document.getElementById("cloud-sync-feedback");
  if (!el) return;
  el.textContent = message || "";
  el.style.color = isError ? "#dc2626" : "#15803d";
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
