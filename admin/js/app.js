/**
 * app.js - Main Application Logic for Bhrigu Kripa Transport
 * Freight Settlement Memo (Bilty / Challan 101+)
 * Generates 3 official copies: Office (Pink), Driver (Yellow), Consignor (Blue)
 */

let currentViewCopy = "all"; // "all" or specific copy code
let isNumberLocked = true;

// Active State for Freight Memo
let activeBilty = {
  id: null,
  challanNo: 101,
  date: "",
  from: "",
  to: "",
  consignor: "",
  consignee: "",
  address: "",
  partyGstin: "", // Explicitly empty by default
  oneTruckLoad: "",
  shortage: "upto 300 / 200 / 100 Kgs. not disputable",
  advance: "",
  guaranteeCharge: "",
  octroiNote: "",
  freightAmount: "",
  actualWeight: "",
  paymentType: "TO PAY",
  risk: "OWNER'S RISK",
  truckNo: "",
  ownerName: "",
  ownerAddress: "",
  ownerPhone: "",
  driverName: "",
  driverLicense: "",
  driverAddress: "",
  isTestPage: false
};

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

function initApp() {
  const memoForm = document.getElementById("bilty-form");
  if (!memoForm) return;

  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get("edit");
  const dupId = urlParams.get("duplicate");

  if (editId) {
    loadDocumentForEdit(editId);
  } else if (dupId) {
    loadDocumentForDuplicate(dupId);
  } else {
    initNewBilty();
  }

  setupEventListeners();
  populateAutocompleteDatalists();
  checkBackupReminder();
  updateLivePreview();
  updateChallanPill();
}

function initNewBilty() {
  const nextNo = getNextChallanNumber();
  const todayStr = new Date().toISOString().slice(0, 10);

  activeBilty = {
    id: null,
    challanNo: nextNo,
    date: todayStr,
    from: "",
    to: "",
    consignor: "",
    consignee: "",
    address: "",
    partyGstin: "",
    oneTruckLoad: "",
    shortage: "upto 300 / 200 / 100 Kgs. not disputable",
    advance: "",
    guaranteeCharge: "",
    octroiNote: "",
    freightAmount: "",
    actualWeight: "",
    paymentType: "TO PAY",
    risk: "OWNER'S RISK",
    truckNo: "",
    ownerName: "",
    ownerAddress: "",
    ownerPhone: "",
    driverName: "",
    driverLicense: "",
    driverAddress: "",
    isTestPage: false
  };

  isNumberLocked = true;
  fillMemoFormFromState();
}

function loadDocumentForEdit(id) {
  const item = getBiltyById(id);
  if (!item) {
    showToast("Document not found. Starting new.", "error");
    initNewBilty();
    return;
  }

  activeBilty = JSON.parse(JSON.stringify(item));
  activeBilty.isTestPage = false;
  isNumberLocked = true;
  fillMemoFormFromState();
  showToast(`Editing Freight Memo Challan No. ${activeBilty.challanNo}`, "info");
}

function loadDocumentForDuplicate(id) {
  const item = getBiltyById(id);
  if (!item) {
    initNewBilty();
    return;
  }

  activeBilty = JSON.parse(JSON.stringify(item));
  activeBilty.id = null;
  activeBilty.challanNo = getNextChallanNumber();
  activeBilty.date = new Date().toISOString().slice(0, 10);
  activeBilty.isTestPage = false;
  isNumberLocked = true;
  fillMemoFormFromState();
  showToast(`Duplicated as new Challan No. ${activeBilty.challanNo}`, "info");
}

// --- FORM POPULATION & EXTRACTION ---

function fillMemoFormFromState() {
  document.getElementById("field-challan-no").value = activeBilty.challanNo || "";
  document.getElementById("field-challan-no").readOnly = isNumberLocked;
  document.getElementById("field-date").value = activeBilty.date || "";
  document.getElementById("field-from").value = activeBilty.from || "";
  document.getElementById("field-to").value = activeBilty.to || "";
  document.getElementById("field-consignor").value = activeBilty.consignor || "";
  document.getElementById("field-consignee").value = activeBilty.consignee || "";
  document.getElementById("field-address").value = activeBilty.address || "";
  document.getElementById("field-party-gstin").value = activeBilty.partyGstin || "";
  document.getElementById("field-one-truck-load").value = activeBilty.oneTruckLoad || "";
  document.getElementById("field-shortage").value = activeBilty.shortage || "upto 300 / 200 / 100 Kgs. not disputable";
  document.getElementById("field-advance").value = activeBilty.advance || "";
  document.getElementById("field-guarantee-charge").value = activeBilty.guaranteeCharge || "";
  document.getElementById("field-octroi").value = activeBilty.octroiNote || "";
  document.getElementById("field-freight").value = activeBilty.freightAmount || "";
  document.getElementById("field-actual-weight").value = activeBilty.actualWeight || "";
  document.getElementById("field-payment-type").value = activeBilty.paymentType || "TO PAY";
  document.getElementById("field-risk").value = activeBilty.risk || "OWNER'S RISK";
  document.getElementById("field-truck-no").value = activeBilty.truckNo || "";
  document.getElementById("field-owner-name").value = activeBilty.ownerName || "";
  document.getElementById("field-owner-address").value = activeBilty.ownerAddress || "";
  document.getElementById("field-owner-phone").value = activeBilty.ownerPhone || "";
  document.getElementById("field-driver-name").value = activeBilty.driverName || "";
  document.getElementById("field-driver-license").value = activeBilty.driverLicense || "";
  document.getElementById("field-driver-address").value = activeBilty.driverAddress || "";

  updateChallanWarningHint();
}

function readMemoStateFromForm() {
  activeBilty.challanNo = parseInt(document.getElementById("field-challan-no").value, 10) || activeBilty.challanNo;
  activeBilty.date = document.getElementById("field-date").value;
  activeBilty.from = document.getElementById("field-from").value.trim();
  activeBilty.to = document.getElementById("field-to").value.trim();
  activeBilty.consignor = document.getElementById("field-consignor").value.trim();
  activeBilty.consignee = document.getElementById("field-consignee").value.trim();
  activeBilty.address = document.getElementById("field-address").value.trim();
  activeBilty.partyGstin = document.getElementById("field-party-gstin").value.trim().toUpperCase();
  activeBilty.oneTruckLoad = document.getElementById("field-one-truck-load").value.trim();
  activeBilty.shortage = document.getElementById("field-shortage").value;
  activeBilty.advance = document.getElementById("field-advance").value;
  activeBilty.guaranteeCharge = document.getElementById("field-guarantee-charge").value;
  activeBilty.octroiNote = document.getElementById("field-octroi").value.trim();
  activeBilty.freightAmount = document.getElementById("field-freight").value;
  activeBilty.actualWeight = document.getElementById("field-actual-weight").value.trim();
  activeBilty.paymentType = document.getElementById("field-payment-type").value;
  activeBilty.risk = document.getElementById("field-risk").value.trim();
  activeBilty.truckNo = document.getElementById("field-truck-no").value.trim().toUpperCase();
  activeBilty.ownerName = document.getElementById("field-owner-name").value.trim();
  activeBilty.ownerAddress = document.getElementById("field-owner-address").value.trim();
  activeBilty.ownerPhone = document.getElementById("field-owner-phone").value.trim();
  activeBilty.driverName = document.getElementById("field-driver-name").value.trim();
  activeBilty.driverLicense = document.getElementById("field-driver-license").value.trim().toUpperCase();
  activeBilty.driverAddress = document.getElementById("field-driver-address").value.trim();
}

function setupEventListeners() {
  const memoForm = document.getElementById("bilty-form");
  if (memoForm) {
    memoForm.addEventListener("input", () => {
      readMemoStateFromForm();
      updateLivePreview();
      updateChallanWarningHint();
    });
    memoForm.addEventListener("change", () => {
      readMemoStateFromForm();
      updateLivePreview();
      updateChallanWarningHint();
    });
  }

  // Unlock Challan Number
  const btnUnlock = document.getElementById("btn-unlock-number");
  if (btnUnlock) {
    btnUnlock.addEventListener("click", () => {
      isNumberLocked = !isNumberLocked;
      const input = document.getElementById("field-challan-no");
      input.readOnly = isNumberLocked;
      if (!isNumberLocked) {
        input.focus();
        showToast("Challan number unlocked for manual edit.", "info");
      }
    });
  }

  // Reset / New Bilty
  const btnReset = document.getElementById("btn-reset-form");
  if (btnReset) {
    btnReset.addEventListener("click", () => {
      if (confirm("Clear this form and start a new Freight Memo?")) {
        initNewBilty();
        updateLivePreview();
        showToast("New blank bilty ready.", "info");
      }
    });
  }

  // Save Bilty
  const btnSave = document.getElementById("btn-save-bilty");
  if (btnSave) {
    btnSave.addEventListener("click", handleSaveBilty);
  }

  // Print All 3 Copies
  const btnPrintAll = document.getElementById("btn-print-all");
  if (btnPrintAll) {
    btnPrintAll.addEventListener("click", () => {
      triggerPrintAllCopies();
    });
  }

  // Print Single Copy Modal Open
  const btnPrintSingle = document.getElementById("btn-print-single-modal");
  if (btnPrintSingle) {
    btnPrintSingle.addEventListener("click", () => {
      const modal = document.getElementById("modal-print-single");
      if (modal) modal.classList.add("active");
    });
  }

  // Print Test Page
  const btnTestPage = document.getElementById("btn-print-test-page");
  if (btnTestPage) {
    btnTestPage.addEventListener("click", handlePrintTestPage);
  }

  // Mark Manual Pad Modal
  const btnMarkManual = document.getElementById("btn-mark-manual-modal");
  if (btnMarkManual) {
    btnMarkManual.addEventListener("click", () => {
      const modal = document.getElementById("modal-mark-manual");
      const nextNo = getNextChallanNumber();
      const numInput = document.getElementById("manual-skip-number");
      if (numInput) numInput.value = nextNo;
      if (modal) modal.classList.add("active");
    });
  }

  // Header Backup button & Banner Backup button
  const btnHeaderBackup = document.getElementById("btn-header-backup");
  if (btnHeaderBackup) {
    btnHeaderBackup.addEventListener("click", () => {
      exportFullBackupJSON();
      showToast("Backup downloaded successfully!", "success");
      recordBackupTaken();
      checkBackupReminder();
    });
  }
  const btnBannerBackup = document.getElementById("btn-banner-backup");
  if (btnBannerBackup) {
    btnBannerBackup.addEventListener("click", () => {
      exportFullBackupJSON();
      showToast("Backup downloaded successfully!", "success");
      recordBackupTaken();
      checkBackupReminder();
    });
  }
  const btnDismissReminder = document.getElementById("btn-dismiss-reminder");
  if (btnDismissReminder) {
    btnDismissReminder.addEventListener("click", () => {
      const banner = document.getElementById("backup-reminder-banner");
      if (banner) banner.style.display = "none";
    });
  }

  // Download PDF
  const btnPdf = document.getElementById("btn-download-pdf");
  if (btnPdf) {
    btnPdf.addEventListener("click", handleDownloadPDF);
  }

  // Autocomplete auto-fill for parties & trucks
  const consignorInput = document.getElementById("field-consignor");
  if (consignorInput) {
    consignorInput.addEventListener("change", (e) => {
      const party = getPartyByName(e.target.value.trim());
      if (party) {
        if (party.gstin && !document.getElementById("field-party-gstin").value) {
          document.getElementById("field-party-gstin").value = party.gstin;
          activeBilty.partyGstin = party.gstin;
        }
        if (party.address && !document.getElementById("field-address").value) {
          document.getElementById("field-address").value = party.address;
          activeBilty.address = party.address;
        }
        updateLivePreview();
      }
    });
  }

  const truckInput = document.getElementById("field-truck-no");
  if (truckInput) {
    truckInput.addEventListener("change", (e) => {
      const veh = getVehicleByNumber(e.target.value.trim());
      if (veh) {
        if (veh.ownerName && !document.getElementById("field-owner-name").value) {
          document.getElementById("field-owner-name").value = veh.ownerName;
          activeBilty.ownerName = veh.ownerName;
        }
        if (veh.ownerPhone && !document.getElementById("field-owner-phone").value) {
          document.getElementById("field-owner-phone").value = veh.ownerPhone;
          activeBilty.ownerPhone = veh.ownerPhone;
        }
        if (veh.ownerAddress && !document.getElementById("field-owner-address").value) {
          document.getElementById("field-owner-address").value = veh.ownerAddress;
          activeBilty.ownerAddress = veh.ownerAddress;
        }
        if (veh.driverName && !document.getElementById("field-driver-name").value) {
          document.getElementById("field-driver-name").value = veh.driverName;
          activeBilty.driverName = veh.driverName;
        }
        if (veh.driverLicense && !document.getElementById("field-driver-license").value) {
          document.getElementById("field-driver-license").value = veh.driverLicense;
          activeBilty.driverLicense = veh.driverLicense;
        }
        updateLivePreview();
      }
    });
  }

  // Copy tabs filter in preview pane
  document.querySelectorAll(".copy-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".copy-tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentViewCopy = btn.getAttribute("data-copy");
      updatePreviewDisplayMode();
    });
  });

  // Mobile View Toggles
  const btnToggleEditor = document.getElementById("btn-toggle-editor");
  const btnTogglePreview = document.getElementById("btn-toggle-preview");
  const editorPane = document.querySelector(".editor-pane");
  const previewPane = document.querySelector(".preview-pane");

  if (btnToggleEditor && btnTogglePreview && editorPane && previewPane) {
    btnToggleEditor.addEventListener("click", () => {
      editorPane.style.display = "flex";
      previewPane.style.display = "none";
      btnToggleEditor.classList.add("btn-primary");
      btnToggleEditor.classList.remove("btn-secondary");
      btnTogglePreview.classList.add("btn-secondary");
      btnTogglePreview.classList.remove("btn-primary");
    });

    btnTogglePreview.addEventListener("click", () => {
      editorPane.style.display = "none";
      previewPane.style.display = "flex";
      btnTogglePreview.classList.add("btn-primary");
      btnTogglePreview.classList.remove("btn-secondary");
      btnToggleEditor.classList.add("btn-secondary");
      btnToggleEditor.classList.remove("btn-primary");
      updateLivePreview();
    });
  }
}

// --- SAVE BILTY ---

function handleSaveBilty() {
  readMemoStateFromForm();

  if (!activeBilty.consignor) {
    alert("Please enter Name of Consignor");
    document.getElementById("field-consignor").focus();
    return;
  }
  if (!activeBilty.from) {
    alert("Please enter FROM (Origin)");
    document.getElementById("field-from").focus();
    return;
  }
  if (!activeBilty.to) {
    alert("Please enter TO (Destination)");
    document.getElementById("field-to").focus();
    return;
  }

  // Check clash if new
  if (!activeBilty.id && isChallanNumberUsed(activeBilty.challanNo)) {
    const nextAvail = getNextChallanNumber();
    if (confirm(`Challan No. ${activeBilty.challanNo} is already used!\n\nDo you want to automatically use the next available number: #${nextAvail}?`)) {
      activeBilty.challanNo = nextAvail;
      document.getElementById("field-challan-no").value = nextAvail;
    } else {
      return;
    }
  }

  activeBilty.isTestPage = false;
  const saved = saveBilty(activeBilty);

  // Auto-save parties & vehicles to autocomplete database
  if (activeBilty.consignor) {
    saveParty({
      name: activeBilty.consignor,
      gstin: activeBilty.partyGstin || "",
      address: activeBilty.address || ""
    });
  }
  if (activeBilty.consignee) {
    saveParty({
      name: activeBilty.consignee,
      gstin: "",
      address: activeBilty.address || ""
    });
  }
  if (activeBilty.truckNo) {
    saveVehicle({
      truckNo: activeBilty.truckNo,
      ownerName: activeBilty.ownerName || "",
      ownerPhone: activeBilty.ownerPhone || "",
      ownerAddress: activeBilty.ownerAddress || "",
      driverName: activeBilty.driverName || "",
      driverLicense: activeBilty.driverLicense || ""
    });
  }

  populateAutocompleteDatalists();
  showToast(`Freight Memo #${saved.challanNo} saved successfully!`, "success");

  // Prepare next bilty
  setTimeout(() => {
    initNewBilty();
    updateLivePreview();
    updateChallanPill();
  }, 600);
}

// --- PRINT HANDLING ---

function handlePrintTestPage() {
  const prevBilty = JSON.parse(JSON.stringify(activeBilty));

  // Dummy values for per-bilty fields only (real company profile is used from config)
  activeBilty = {
    ...activeBilty,
    challanNo: "TEST",
    isTestPage: true,
    date: new Date().toISOString().slice(0, 10),
    from: "DHANBAD",
    to: "KOLKATA",
    consignor: "M/s Maa Bhawani Enterprises",
    consignee: "M/s Bengal Steels Ltd.",
    address: "Howrah Industrial Estate, Kolkata",
    partyGstin: "19AAACP1234F1Z5",
    oneTruckLoad: "TMT Iron Rods",
    shortage: "upto 300 / 200 / 100 Kgs. not disputable",
    advance: "15000",
    guaranteeCharge: "500",
    octroiNote: "",
    freightAmount: "45000",
    actualWeight: "24.500 MT",
    paymentType: "TO PAY",
    risk: "OWNER'S RISK",
    truckNo: "JH10AN1234",
    ownerName: "Rajesh Kumar Singh",
    ownerAddress: "Govindpur, Dhanbad",
    ownerPhone: "9876543210",
    driverName: "Ramesh Sharma",
    driverLicense: "JH-1020180045612",
    driverAddress: "Barwadda, Dhanbad"
  };

  updateLivePreview();

  setTimeout(() => {
    window.print();

    // Restore original form state after print dialog closes
    setTimeout(() => {
      activeBilty = prevBilty;
      updateLivePreview();
      showToast("Test print finished. Counter was NOT advanced.", "info");
    }, 500);
  }, 200);
}

function triggerPrintAllCopies() {
  readMemoStateFromForm();
  activeBilty.isTestPage = false;
  document.querySelectorAll(".bilty-page").forEach(p => p.classList.remove("hide-in-print"));
  updateLivePreview();
  setTimeout(() => {
    window.print();
  }, 150);
}

function triggerPrintSingleCopy(copyCode) {
  closeModal("modal-print-single");
  readMemoStateFromForm();
  activeBilty.isTestPage = false;

  updateLivePreview();

  const pages = document.querySelectorAll(".bilty-page");
  pages.forEach(p => {
    if (p.getAttribute("data-copy-code") === copyCode) {
      p.classList.remove("hide-in-print");
    } else {
      p.classList.add("hide-in-print");
    }
  });

  setTimeout(() => {
    window.print();
    setTimeout(() => {
      pages.forEach(p => p.classList.remove("hide-in-print"));
    }, 500);
  }, 200);
}

// --- LIVE PREVIEW RENDERING ---

function updateLivePreview() {
  const container = document.getElementById("preview-copies-container");
  if (!container) return;

  const config = getConfig();
  const formattedDate = formatDateDisplay(activeBilty.date);
  const freightWords = activeBilty.freightAmount ? numberToIndianWords(activeBilty.freightAmount) : "";

  const copies = [
    { code: "transporter", title: "TRANSPORTER / OFFICE COPY", tintClass: "copy-transporter" },
    { code: "driver", title: "DRIVER / VEHICLE COPY", tintClass: "copy-driver" },
    { code: "consignor", title: "CONSIGNOR COPY", tintClass: "copy-consignor" }
  ];

  container.innerHTML = copies.map(copy =>
    generateSingleCopyHTML(copy, activeBilty, formattedDate, freightWords, config)
  ).join("\n");

  updatePreviewDisplayMode();
}

function updatePreviewDisplayMode() {
  const pages = document.querySelectorAll("#preview-copies-container .bilty-page");
  if (!pages.length) return;

  pages.forEach(p => {
    const code = p.getAttribute("data-copy-code");
    if (currentViewCopy === "all" || currentViewCopy === code) {
      p.style.display = "flex";
    } else {
      p.style.display = "none";
    }
  });
}

/**
 * Generates 1 exact page of Freight Settlement Memo (Pink, Yellow, or Blue)
 * In modern LR-Style layout: Single 1.5px dark outer border, 4-row header bank box,
 * 6 unified aligned rows, Rupees ... Only, 18mm signature row, solid black amounts.
 */
function generateSingleCopyHTML(copy, data, formattedDate, freightWords, config) {
  const isTest = (data.isTestPage === true || data.challanNo === "TEST");
  const challanDisplay = isTest ? "TEST" : (data.challanNo || "---");
  const phoneList = (config.phones && config.phones.length > 0) ? config.phones : ["9576195216", "9572832737", "9128195216"];
  const isBw = config.logoPrintMode === "bw";

  const consignorVal = data.consignor ? escapeHtml(data.consignor) : '&nbsp;';
  const consigneeVal = data.consignee ? escapeHtml(data.consignee) : '&nbsp;';
  const addressVal = data.address ? escapeHtml(data.address) : '&nbsp;';
  const dateVal = formattedDate || '&nbsp;';

  const truckNoVal = data.truckNo ? escapeHtml(data.truckNo) : '&nbsp;';
  const ownerNameVal = data.ownerName ? escapeHtml(data.ownerName) : '&nbsp;';
  const ownerAddressVal = data.ownerAddress ? escapeHtml(data.ownerAddress) : '&nbsp;';
  const ownerPhoneVal = data.ownerPhone ? escapeHtml(data.ownerPhone) : '&nbsp;';

  const driverNameVal = data.driverName ? escapeHtml(data.driverName) : '&nbsp;';
  const driverLicenseVal = data.driverLicense ? escapeHtml(data.driverLicense) : '&nbsp;';
  const driverAddressVal = data.driverAddress ? escapeHtml(data.driverAddress) : '&nbsp;';

  // Strictly enforce real company addresses
  const headOffice = (config.headOffice && !config.headOffice.includes("Dhanbad Road")) 
    ? config.headOffice 
    : DEFAULT_CONFIG.headOffice;
  const branchOffice = (config.branchOffice && !config.branchOffice.includes("Mandi Gate")) 
    ? config.branchOffice 
    : DEFAULT_CONFIG.branchOffice;

  // Format Octroi row: Label is "Octroi will be paid by the consignee :", value is either custom note or dotted line
  let octroiValHTML = '<span class="value-dots"></span>';
  if (data.octroiNote && data.octroiNote.trim() !== "Octroi will be paid by the consignee" && data.octroiNote.trim() !== "") {
    octroiValHTML = escapeHtml(data.octroiNote.trim());
  }

  const bankHighlightClass = (config.highlightBankBox !== false) ? "bank-yellow" : "bank-plain";

  return `
    <div class="bilty-page ${copy.tintClass}" data-copy-code="${copy.code}">
      ${isTest ? `
        <div class="memo-test-stamp">
          TEST SAMPLE &bull; NOT FOR DISPATCH
        </div>
      ` : ''}

      <!-- 1. Copy Banner -->
      <div class="copy-badge-banner">
        ${copy.title}
      </div>

      <!-- 2. Header Top Row: Challan No, Title Box, Phones / Email / Website -->
      <div class="memo-top-row">
        <div class="challan-box">
          <span class="challan-label">CHALLAN NO.</span>
          <span class="challan-value">${challanDisplay}</span>
        </div>

        <div class="memo-title-block">
          <div class="memo-title-border">${escapeHtml(config.memoTitle || "FREIGHT SETTLEMENT MEMO")}</div>
          <div class="jurisdiction-sub">${escapeHtml((config.taglines && config.taglines[0]) || "All Subject to Dhanbad Jurisdiction")}</div>
        </div>

        <div class="memo-top-right-block">
          <div class="memo-phones">
            <svg class="phone-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
            <div class="phone-numbers-col">
              ${phoneList.map(p => `<div>${escapeHtml(p)}</div>`).join("")}
            </div>
          </div>
          ${config.email ? `
            <div class="header-extra-line">
              <svg class="header-extra-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
              <span>${escapeHtml(config.email)}</span>
            </div>
          ` : ''}
          ${config.website ? `
            <div class="header-extra-line">
              <svg class="header-extra-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
              <span>${escapeHtml(formatDisplayWebsite(config.website))}</span>
            </div>
          ` : ''}
        </div>
      </div>

      <!-- 3. Company Row: Logo, Dominant Heading & Addresses, and Header Bank Box -->
      <div class="memo-company-row">
        <div class="logo-area">
          <img src="${config.logoPath || 'assets/logo.png'}" alt="Logo" class="sage-logo-img ${isBw ? 'logo-bw' : ''}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
          <div class="logo-placeholder" style="display:none;">
            <strong>BHRIGU</strong>
            <span>KRIPA</span>
          </div>
        </div>

        <div class="company-details-block">
          <h2 class="company-name">${escapeHtml(config.companyName || "Bhrigu Kripa Transport")}</h2>
          <div class="company-subtext">Head Office : ${escapeHtml(headOffice)}</div>
          <div class="company-subtext">Branch Office : ${escapeHtml(branchOffice)}</div>
          <div class="company-agency-tag">${escapeHtml((config.taglines && config.taglines[1]) || "TRANSPORT CONTRACTOR & COMMISSION AGENT")}</div>
          <div class="company-service-tag">${escapeHtml((config.taglines && config.taglines[2]) || "ALL INDIA SERVICE AVAILABLE")}</div>
        </div>

        <!-- 4-row yellow highlighted bank details box in header -->
        <div class="header-bank-box ${bankHighlightClass}">
          <div class="header-bank-title">BANK DETAILS</div>
          <div class="header-bank-body">
            <div class="header-bank-line"><span class="h-bank-lbl">A/c No:</span><span class="h-bank-val">201003618876</span></div>
            <div class="header-bank-line"><span class="h-bank-lbl">IFSC:</span><span class="h-bank-val">INDB0000873</span></div>
            <div class="header-bank-line"><span class="h-bank-lbl">Bank:</span><span class="h-bank-val">IndusInd Bank</span></div>
            <div class="header-bank-line"><span class="h-bank-lbl">Branch:</span><span class="h-bank-val">Govindpur</span></div>
          </div>
        </div>
      </div>

      <!-- 4. Route row: FROM & GSTIN & TO -->
      <div class="route-row">
        <div class="route-box-container">
          <span class="route-label">FROM :</span>
          <div class="route-box">${escapeHtml(data.from || '')}</div>
        </div>

        <div class="memo-gstin-center">
          GSTIN : ${escapeHtml(config.gstin || "20AKAPJ3435E1ZY")}
        </div>

        <div class="route-box-container" style="justify-content:flex-end;">
          <span class="route-label">TO :</span>
          <div class="route-box">${escapeHtml(data.to || '')}</div>
        </div>
      </div>

      <!-- 5. Parties details lines: Full dotted underlines for handwriting -->
      <div class="party-details-section">
        <div class="dotted-line-row">
          <span class="field-label">Name of Consignor</span>
          <span class="field-dots" style="flex:2;">${consignorVal}</span>
          <span class="field-label" style="margin-left: 14px;">Date</span>
          <span class="field-dots" style="flex:1; max-width: 140px; text-align:center;">${dateVal}</span>
        </div>

        <div class="dotted-line-row">
          <span class="field-label">Name of Consignee</span>
          <span class="field-dots">${consigneeVal}</span>
        </div>

        <div class="dotted-line-row">
          <span class="field-label">Address</span>
          <span class="field-dots">${addressVal}</span>
        </div>
      </div>

      <!-- 6. Main Bilty Table: 6 Unified Rows ensuring 100% horizontal alignment -->
      <table class="bilty-table">
        <thead>
          <tr>
            <th class="col-sl">SL. NO.</th>
            <th class="col-desc-lbl">DESCRIPTION OF GOODS</th>
            <th class="col-desc-val"></th>
            <th class="col-freight">FREIGHT</th>
            <th class="col-vertical-risk"></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="col-sl">1.</td>
            <td class="col-desc-lbl">One Truck Load :</td>
            <td class="col-desc-val">${escapeHtml(data.oneTruckLoad || '')}</td>
            <td class="col-freight" rowspan="6">
              <div class="freight-cell-wrapper">
                <div class="freight-amount-box">
                  <span class="freight-val">${data.freightAmount ? '₹ ' + formatIndianNumber(data.freightAmount) : ''}</span>
                  ${freightWords ? `<span class="freight-words">${escapeHtml(freightWords)}</span>` : ''}
                </div>
                <div class="actual-weight-box">
                  <span class="actual-weight-label">Actual Weight :</span>
                  <span class="actual-weight-val">${escapeHtml(data.actualWeight || '')}</span>
                </div>
              </div>
            </td>
            <td class="col-vertical-risk" rowspan="6">
              <div class="vertical-risk-text">
                ${escapeHtml(data.paymentType || 'TO PAY')} &bull; ${escapeHtml(data.risk || "OWNER'S RISK")}
              </div>
            </td>
          </tr>
          <tr>
            <td class="col-sl">2.</td>
            <td class="col-desc-lbl">Party GSTIN :</td>
            <td class="col-desc-val party-gstin-cell">${escapeHtml(data.partyGstin || '')}</td>
          </tr>
          <tr>
            <td class="col-sl">3.</td>
            <td class="col-desc-lbl">Shortage :</td>
            <td class="col-desc-val">${escapeHtml(data.shortage || '')}</td>
          </tr>
          <tr>
            <td class="col-sl">4.</td>
            <td class="col-desc-lbl">Advance :</td>
            <td class="col-desc-val">${data.advance ? '₹ ' + formatIndianNumber(data.advance) : ''}</td>
          </tr>
          <tr>
            <td class="col-sl">5.</td>
            <td class="col-desc-lbl">Guarantee Charge :</td>
            <td class="col-desc-val">${data.guaranteeCharge ? '₹ ' + formatIndianNumber(data.guaranteeCharge) : ''}</td>
          </tr>
          <tr>
            <td class="col-sl">6.</td>
            <td class="col-desc-lbl">Octroi will be paid by the consignee :</td>
            <td class="col-desc-val octroi-cell">${octroiValHTML}</td>
          </tr>
        </tbody>
      </table>

      <!-- 7. Note Section: Full 3 terms printed without truncation -->
      <div class="memo-note-section">
        <span class="note-label">Note :</span>
        <ol class="note-list">
          <li>1. We shall not be responsible for the intimation regarding non delivery of materials after 30 days.</li>
          <li>2. Company or Lorry Driver and Owner is not responsible for leakage, breakage and damage of goods.</li>
          <li>3. During after challan is signed till the delivery of goods in satisfactory condition the total risk, what ever will be on truck owner and his driver after challan is signed by any of them.</li>
        </ol>
      </div>

      <!-- 8. Signatures Row: Driver, Consignor, Manager (spaced >= 8mm inside page edge, ~18mm tall) -->
      <div class="signatures-row">
        <div class="sign-box" style="text-align: left;">
          <span class="sign-title">Driver's Signature</span>
        </div>
        <div class="sign-box">
          <span class="sign-title">Signature of Consignor</span>
        </div>
        <div class="sign-box" style="text-align: right;">
          <span class="sign-title" style="margin-right: 8mm;">Manager</span>
        </div>
      </div>

      <!-- 9. Vehicle & Driver Bottom Details Section with Truck Illustration -->
      <div class="footer-details-grid">
        <div class="vehicle-left-col">
          <div class="mini-detail-row">
            <span class="mini-detail-label">Truck no.</span>
            <span class="mini-detail-val">${truckNoVal}</span>
          </div>
          <div class="mini-detail-row">
            <span class="mini-detail-label">Owner's name</span>
            <span class="mini-detail-val">${ownerNameVal}</span>
          </div>
          <div class="mini-detail-row">
            <span class="mini-detail-label">Address</span>
            <span class="mini-detail-val">${ownerAddressVal}</span>
          </div>
          <div class="mini-detail-row">
            <span class="mini-detail-label">Ph. No.</span>
            <span class="mini-detail-val">${ownerPhoneVal}</span>
          </div>
        </div>

        <div class="truck-center-col">
          <img src="${config.truckPath || 'assets/truck.png'}" alt="Truck" class="truck-img" onerror="this.style.display='none';">
        </div>

        <div class="driver-right-col">
          <div class="mini-detail-row">
            <span class="mini-detail-label">Driver's Name</span>
            <span class="mini-detail-val">${driverNameVal}</span>
          </div>
          <div class="mini-detail-row">
            <span class="mini-detail-label">Driver's L. No.</span>
            <span class="mini-detail-val">${driverLicenseVal}</span>
          </div>
          <div class="mini-detail-row">
            <span class="mini-detail-label">Address</span>
            <span class="mini-detail-val">${driverAddressVal}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// --- PDF DOWNLOAD ---

async function handleDownloadPDF() {
  if (typeof window.jspdf === "undefined" || typeof html2canvas === "undefined") {
    alert("PDF library is not loaded. Please use Print -> Save as PDF instead.");
    return;
  }

  showToast("Generating PDF... please wait", "info");

  try {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4"
    });

    const pages = document.querySelectorAll("#preview-copies-container .bilty-page");
    if (!pages.length) return;

    // Temporarily ensure all pages are visible for rendering
    pages.forEach(p => (p.style.display = "flex"));

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      const canvas = await html2canvas(page, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff"
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      if (i > 0) pdf.addPage("a4", "landscape");

      // Fit to A4 landscape (297mm x 210mm) with 8mm margin
      pdf.addImage(imgData, "JPEG", 8, 8, 281, 194);
    }

    updatePreviewDisplayMode();
    const docName = `Bilty_Challan_${activeBilty.challanNo || '101'}.pdf`;
    pdf.save(docName);
    showToast(`Downloaded ${docName}`, "success");
  } catch (err) {
    console.error("PDF generation failed:", err);
    updatePreviewDisplayMode();
    showToast("PDF generation failed: " + err.message, "error");
  }
}

// --- HELPER FUNCTIONS ---

function updateChallanPill() {
  const pill = document.getElementById("header-next-challan");
  if (pill) {
    pill.textContent = getNextChallanNumber();
  }
}

function updateChallanWarningHint() {
  const hint = document.getElementById("challan-warning-hint");
  if (!hint) return;

  const currentVal = parseInt(document.getElementById("field-challan-no").value, 10);
  if (!currentVal) {
    hint.textContent = "Challan number required.";
    hint.style.color = "var(--danger)";
    return;
  }

  if (isChallanNumberUsed(currentVal)) {
    hint.textContent = `⚠️ Warning: Challan #${currentVal} already exists in records!`;
    hint.style.color = "var(--danger)";
  } else {
    hint.textContent = "Valid Challan Number. No clash detected.";
    hint.style.color = "var(--text-muted)";
  }
}

function populateAutocompleteDatalists() {
  const parties = getSavedParties();
  const partyList = document.getElementById("party-suggestions");
  if (partyList) {
    partyList.innerHTML = parties.map(p => `<option value="${escapeHtml(p.name)}">`).join("");
  }

  const vehicles = getSavedVehicles();
  const truckList = document.getElementById("truck-suggestions");
  if (truckList) {
    truckList.innerHTML = vehicles.map(v => `<option value="${escapeHtml(v.truckNo)}">`).join("");
  }
}

function handleMarkNumberUsedManually() {
  const numInput = document.getElementById("manual-skip-number");
  const reasonInput = document.getElementById("manual-skip-reason");
  const num = parseInt(numInput.value, 10);
  const reason = reasonInput.value.trim() || "Written on physical pad";

  if (isNaN(num) || num <= 0) {
    alert("Please enter a valid number");
    return;
  }

  try {
    markNumberAsUsedManually(num, reason);
    closeModal("modal-mark-manual");
    showToast(`Challan No. ${num} marked as used manually.`, "success");
    initNewBilty();
    updateLivePreview();
    updateChallanPill();
  } catch (e) {
    alert(e.message);
  }
}

function closeModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.remove("active");
}

function formatDateDisplay(isoStr) {
  if (!isoStr) return "";
  const parts = isoStr.split("-");
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return isoStr;
}

function formatIndianNumber(numStr) {
  if (!numStr) return "";
  const clean = String(numStr).replace(/,/g, "").trim();
  const n = parseFloat(clean);
  if (isNaN(n)) return numStr;
  return n.toLocaleString("en-IN");
}

function checkBackupReminder() {
  const banner = document.getElementById("backup-reminder-banner");
  if (!banner) return;

  if (shouldShowBackupReminder()) {
    banner.style.display = "flex";
  } else {
    banner.style.display = "none";
  }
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

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
