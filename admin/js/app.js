const MANAGER_SIGN_DATA_URI = "data:image/png;base64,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";

/**
 * app.js - Main Application Logic for Bhrigu Kripa Transport
 * Freight Settlement Memo (Bilty / Challan 101+)
 * Generates 3 official copies: Office (Pink), Driver (Yellow), Consignor (Blue)
 */

let currentDocType = "memo"; // "memo" or "lr"
let currentViewCopy = "all"; // "all" or specific copy code
let isNumberLocked = true;
let isLrNumberLocked = true;

// Active State for Freight Memo
let activeBilty = {
  id: null,
  docType: "memo",
  challanNo: 101,
  date: "",
  from: "",
  to: "",
  consignor: "",
  consignee: "",
  address: "",
  partyGstin: "", // Explicitly empty by default
  invoiceNo: "",
  invoiceDate: "",
  invoiceValue: "",
  oneTruckLoad: "",
  packages: "",
  quantity: "",
  actualWeight: "",
  ratePmt: "",
  freightType: "PMT",
  extraItems: [],
  shortage: "upto 300 / 200 / 100 Kgs. not disputable",
  advance: "",
  guaranteeCharge: "",
  freightAmount: "",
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

// Active State for Lorry Receipt (LR) — all fields start empty
let activeLr = {
  id: null,
  docType: "lr",
  cnNo: 1,
  challanNo: 1,
  date: "",
  deliveryType: "",
  from: "",
  to: "",
  consignor: "",
  consignee: "",
  consignorAddress: "",
  consigneeAddress: "",
  consignorGstin: "",
  consigneeGstin: "",
  gstPayableBy: "",
  gstPayableGstin: "",
  vehicleNo: "",
  truckNo: "",
  ewayBillNo: "",
  ewayBillValidity: "",
  invoiceNo: "",
  invoiceDate: "",
  packages: "",
  quantity: "",
  descriptionOfGoods: "",
  extraItems: [],
  actualWeight: "",
  grossWeight: "",
  chargedWeight: "",
  weightUnit: "MT",
  goodsValue: "",
  freightType: "PMT",
  ratePmt: "",
  guaranteeCharge: "",
  freightAmount: "",
  advance: "",
  balanceFreight: "",
  paymentType: "",
  insuranceType: "not_insured",
  insuranceCompany: "",
  insurancePolicyNo: "",
  insuranceDate: "",
  insuranceAmount: "",
  insuranceRisk: "",
  remarks: "",
  driverName: "",
  driverLicense: "",
  ownerName: "",
  ownerPhone: "",
  isTestPage: false
};

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

function initApp() {
  const memoForm = document.getElementById("bilty-form");
  if (!memoForm) return;

  const urlParams = new URLSearchParams(window.location.search);
  const typeParam = urlParams.get("type");
  const editId = urlParams.get("edit");
  const dupId = urlParams.get("duplicate");

  if (typeParam === "lr") {
    currentDocType = "lr";
  } else {
    currentDocType = "memo";
  }

  const syncFromId = urlParams.get("syncFrom");
  initAutoSyncPreference();

  if (editId) {
    loadDocumentForEdit(editId);
  } else if (dupId) {
    loadDocumentForDuplicate(dupId);
  } else if (syncFromId) {
    loadDocumentForSyncedCopy(syncFromId, currentDocType);
  } else {
    initNewBilty();
    initNewLr();
  }

  applyDocTypeUI();
  setupEventListeners();
  populateAutocompleteDatalists();
  checkBackupReminder();
  updateLivePreview();
  updateChallanPill();

  const verElem = document.getElementById("app-version-display");
  if (verElem && typeof APP_VERSION !== "undefined") {
    verElem.textContent = "v" + APP_VERSION;
  }
}

function initNewBilty() {
  const nextNo = getNextChallanNumber();
  const todayStr = new Date().toISOString().slice(0, 10);

  activeBilty = {
    id: null,
    docType: "memo",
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
    invoiceNo: "", invoiceDate: "", invoiceValue: "", ratePmt: "", freightType: "PMT", packages: "", quantity: "", extraItems: [],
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

function initNewLr() {
  const nextCn = getNextLrNumber();
  const todayStr = new Date().toISOString().slice(0, 10);

  activeLr = {
    id: null,
    docType: "lr",
    cnNo: nextCn,
    challanNo: nextCn,
    date: todayStr,
    deliveryType: "",
    from: "",
    to: "",
    consignor: "",
    consignee: "",
    consignorAddress: "",
    consigneeAddress: "",
    consignorGstin: "",
    consigneeGstin: "",
    gstPayableBy: "",
    gstPayableGstin: "",
    vehicleNo: "",
    truckNo: "",
    ewayBillNo: "",
    ewayBillValidity: "",
    invoiceNo: "",
    invoiceDate: "",
    packages: "",
    quantity: "",
    descriptionOfGoods: "",
    extraItems: [],
    actualWeight: "",
    grossWeight: "",
    chargedWeight: "",
    weightUnit: "MT",
    goodsValue: "",
    freightType: "PMT",
    ratePmt: "",
    guaranteeCharge: "",
    freightAmount: "",
    advance: "",
    balanceFreight: "",
    paymentType: "",
    insuranceType: "not_insured",
    insuranceCompany: "",
    insurancePolicyNo: "",
    insuranceDate: "",
    insuranceAmount: "",
    insuranceRisk: "",
    remarks: "",
    driverName: "",
    driverLicense: "",
    ownerName: "",
    ownerPhone: "",
    isTestPage: false
  };

  isLrNumberLocked = true;
  fillLrFormFromState();
}

function switchDocType(type) {
  const nextType = type === "lr" ? "lr" : "memo";
  if (nextType !== currentDocType && isAutoSyncEnabled()) {
    if (currentDocType === "memo") {
      readMemoStateFromForm();
    } else {
      readLrStateFromForm();
    }
  }
  currentDocType = nextType;
  currentViewCopy = "all";
  if (currentDocType === "lr") {
    fillLrFormFromState();
  } else {
    fillMemoFormFromState();
  }
  applyDocTypeUI();
  updateLivePreview();
  updateChallanPill();
}

function applyDocTypeUI() {
  const tabMemo = document.getElementById("tab-doc-memo");
  const tabLr = document.getElementById("tab-doc-lr");
  const memoForm = document.getElementById("bilty-form");
  const lrForm = document.getElementById("lr-form");
  const paneTitle = document.getElementById("editor-pane-title");
  const indicatorText = document.getElementById("doctype-indicator-text");
  const btnSave = document.getElementById("btn-save-bilty");
  const btnSyncDoc = document.getElementById("btn-sync-other-doc");
  const copyTabsContainer = document.querySelector(".copy-tabs");

  if (btnSyncDoc) {
    btnSyncDoc.textContent = currentDocType === "lr" ? "⇄ Copy to Memo" : "⇄ Copy to LR";
  }

  const startSerial = (typeof getUnifiedStartNumber === "function")
    ? getUnifiedStartNumber()
    : (getConfig().startingChallanNo || 101);

  if (currentDocType === "memo") {
    if (tabMemo) tabMemo.classList.add("active");
    if (tabLr) tabLr.classList.remove("active");
    if (memoForm) memoForm.style.display = "flex";
    if (lrForm) lrForm.style.display = "none";
    if (paneTitle) paneTitle.textContent = "🚚 Freight Memo Entry Form";
    if (indicatorText) indicatorText.textContent = `Synced Freight Memo & LR (Shared Serial ${startSerial}+)`;
    if (btnSave) btnSave.textContent = "💾 Save Bilty";

    if (copyTabsContainer) {
      copyTabsContainer.innerHTML = `
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'all' ? 'active' : ''}" data-copy="all">All 3 Copies</button>
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'transporter' ? 'active' : ''}" data-copy="transporter">1. Office Copy (Pink)</button>
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'driver' ? 'active' : ''}" data-copy="driver">2. Driver Copy (Yellow)</button>
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'consignor' ? 'active' : ''}" data-copy="consignor">3. Consignor Copy (Blue)</button>
      `;
    }
  } else {
    if (tabMemo) tabMemo.classList.remove("active");
    if (tabLr) tabLr.classList.add("active");
    if (memoForm) memoForm.style.display = "none";
    if (lrForm) lrForm.style.display = "flex";
    if (paneTitle) paneTitle.textContent = "📦 Lorry Receipt (LR) Entry Form";
    if (indicatorText) indicatorText.textContent = `Synced Lorry Receipt & Freight Memo (Shared Serial ${startSerial}+)`;
    if (btnSave) btnSave.textContent = "💾 Save Lorry Receipt";

    if (copyTabsContainer) {
      copyTabsContainer.innerHTML = `
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'all' ? 'active' : ''}" data-copy="all">All 3 Copies</button>
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'consignor' ? 'active' : ''}" data-copy="consignor">1. Consignor Copy (Blue)</button>
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'consignee_office' ? 'active' : ''}" data-copy="consignee_office">2. Office Copy (Pink)</button>
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'lorry' ? 'active' : ''}" data-copy="lorry">3. Lorry Copy (Yellow)</button>
      `;
    }
  }

  if (copyTabsContainer) {
    copyTabsContainer.querySelectorAll(".copy-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        copyTabsContainer.querySelectorAll(".copy-tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentViewCopy = btn.getAttribute("data-copy");
        updatePreviewDisplayMode();
      });
    });
  }
}

function loadDocumentForEdit(id) {
  const item = getBiltyById(id);
  if (!item) {
    showToast("Document not found. Starting new.", "error");
    initNewBilty();
    initNewLr();
    return;
  }

  const type = item.docType || "memo";
  currentDocType = type;

  if (type === "lr") {
    activeLr = JSON.parse(JSON.stringify(item));
    activeLr.isTestPage = false;
    const serial = parseInt(activeLr.cnNo || activeLr.challanNo, 10) || getNextLrNumber();
    activeLr.cnNo = serial;
    activeLr.challanNo = serial;

    const pairedMemo = getBiltyByChallanNo(serial, "memo");
    if (pairedMemo) {
      activeBilty = JSON.parse(JSON.stringify(pairedMemo));
      activeBilty.isTestPage = false;
      activeBilty.challanNo = serial;
    } else {
      initNewBilty();
      activeBilty.challanNo = serial;
    }

    if (isAutoSyncEnabled()) {
      syncLrToMemo(activeLr);
    }
    isLrNumberLocked = true;
    isNumberLocked = true;
    fillMemoFormFromState();
    fillLrFormFromState();
    showToast(`Editing Synced Receipt #${serial} (LR & Freight Memo)`, "info");
  } else {
    activeBilty = JSON.parse(JSON.stringify(item));
    activeBilty.isTestPage = false;
    const serial = parseInt(activeBilty.challanNo, 10) || getNextChallanNumber();
    activeBilty.challanNo = serial;

    const pairedLr = getBiltyByChallanNo(serial, "lr");
    if (pairedLr) {
      activeLr = JSON.parse(JSON.stringify(pairedLr));
      activeLr.isTestPage = false;
      activeLr.cnNo = serial;
      activeLr.challanNo = serial;
    } else {
      initNewLr();
      activeLr.cnNo = serial;
      activeLr.challanNo = serial;
    }

    if (isAutoSyncEnabled()) {
      syncMemoToLr(activeBilty);
    }
    isNumberLocked = true;
    isLrNumberLocked = true;
    fillLrFormFromState();
    fillMemoFormFromState();
    showToast(`Editing Synced Receipt #${serial} (Freight Memo & LR)`, "info");
  }
}

function loadDocumentForDuplicate(id) {
  const item = getBiltyById(id);
  if (!item) {
    initNewBilty();
    initNewLr();
    return;
  }

  const type = item.docType || "memo";
  currentDocType = type;
  const nextSerial = getNextChallanNumber();
  const todayStr = new Date().toISOString().slice(0, 10);

  if (type === "lr") {
    initNewBilty();
    activeLr = JSON.parse(JSON.stringify(item));
    activeLr.id = null;
    activeLr.cnNo = nextSerial;
    activeLr.challanNo = nextSerial;
    activeLr.date = todayStr;
    activeLr.isTestPage = false;
    isLrNumberLocked = true;
    isNumberLocked = true;
    if (isAutoSyncEnabled()) {
      syncLrToMemo(activeLr);
    }
    fillMemoFormFromState();
    fillLrFormFromState();
    showToast(`Duplicated as new Serial No. #${nextSerial}`, "info");
  } else {
    initNewLr();
    activeBilty = JSON.parse(JSON.stringify(item));
    activeBilty.id = null;
    activeBilty.challanNo = nextSerial;
    activeBilty.date = todayStr;
    activeBilty.isTestPage = false;
    isNumberLocked = true;
    isLrNumberLocked = true;
    if (isAutoSyncEnabled()) {
      syncMemoToLr(activeBilty);
    }
    fillLrFormFromState();
    fillMemoFormFromState();
    showToast(`Duplicated as new Serial No. #${nextSerial}`, "info");
  }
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

  // Party Invoice Details
  if (document.getElementById("field-invoice-no")) document.getElementById("field-invoice-no").value = activeBilty.invoiceNo || "";
  if (document.getElementById("field-invoice-date")) document.getElementById("field-invoice-date").value = activeBilty.invoiceDate || "";
  if (document.getElementById("field-invoice-value")) document.getElementById("field-invoice-value").value = activeBilty.invoiceValue || "";

  // Main Commodity & Packages & Qty
  document.getElementById("field-one-truck-load").value = activeBilty.oneTruckLoad || "";
  if (document.getElementById("field-packages")) document.getElementById("field-packages").value = activeBilty.packages || "";
  if (document.getElementById("field-quantity")) document.getElementById("field-quantity").value = activeBilty.quantity || "";
  document.getElementById("field-actual-weight").value = activeBilty.actualWeight || "";
  if (document.getElementById("field-rate-pmt")) document.getElementById("field-rate-pmt").value = activeBilty.ratePmt || "";
  if (document.getElementById("field-freight-type")) document.getElementById("field-freight-type").value = activeBilty.freightType || "PMT";

  document.getElementById("field-shortage").value = activeBilty.shortage || "upto 300 / 200 / 100 Kgs. not disputable";
  document.getElementById("field-advance").value = activeBilty.advance || "";
  if (document.getElementById("field-guarantee-charge")) document.getElementById("field-guarantee-charge").value = activeBilty.guaranteeCharge || "";
  document.getElementById("field-freight").value = activeBilty.freightAmount || "";
  document.getElementById("field-payment-type").value = activeBilty.paymentType || "TO PAY";
  document.getElementById("field-risk").value = activeBilty.risk || "OWNER'S RISK";
  document.getElementById("field-truck-no").value = activeBilty.truckNo || "";
  document.getElementById("field-owner-name").value = activeBilty.ownerName || "";
  document.getElementById("field-owner-address").value = activeBilty.ownerAddress || "";
  document.getElementById("field-owner-phone").value = activeBilty.ownerPhone || "";
  document.getElementById("field-driver-name").value = activeBilty.driverName || "";
  document.getElementById("field-driver-license").value = activeBilty.driverLicense || "";
  document.getElementById("field-driver-address").value = activeBilty.driverAddress || "";

  renderGoodsItemsRows("memo");
  updateChallanWarningHint();
  updateMemoBalanceHint();
}

function renderGoodsItemsRows(docType = "memo") {
  const isLr = docType === "lr";
  const container = document.getElementById(isLr ? "lr-goods-items-container" : "goods-items-container");
  if (!container) return;
  const targetObj = isLr ? activeLr : activeBilty;
  container.innerHTML = "";
  if (!targetObj.extraItems || !Array.isArray(targetObj.extraItems)) {
    targetObj.extraItems = [];
  }
  targetObj.extraItems.forEach((item) => {
    container.appendChild(createGoodsItemRowElement(item, docType));
  });
}

function createGoodsItemRowElement(item, docType = "memo") {
  const row = document.createElement("div");
  row.className = "goods-item-row";
  row.innerHTML = `
    <input type="text" class="form-control item-desc" placeholder="Extra Item / Material" value="${escapeHtml(item.desc || '')}" style="flex:2.2;">
    <input type="text" class="form-control item-pkgs" placeholder="Pkgs" value="${escapeHtml(item.pkgs || '')}" style="flex:1;">
    <input type="number" step="any" min="0" class="form-control item-qty" placeholder="Qty" value="${item.qty !== undefined && item.qty !== '' ? item.qty : ''}" style="flex:1;">
    <input type="number" step="0.001" min="0" class="form-control item-weight" placeholder="Wt (MT)" value="${item.weight !== undefined && item.weight !== '' ? item.weight : ''}" style="flex:1.1;">
    <input type="number" step="any" min="0" class="form-control item-pmt" placeholder="Rate PMT" value="${item.ratePmt !== undefined && item.ratePmt !== '' ? item.ratePmt : ''}" style="flex:1.1;">
    <input type="number" class="form-control item-amount" placeholder="Amount (₹)" value="${item.amount !== undefined && item.amount !== '' ? item.amount : ''}" style="flex:1.3;">
    <button type="button" class="btn-remove-item" title="Remove Item Row">✕</button>
  `;

  const descIn = row.querySelector(".item-desc");
  const pkgsIn = row.querySelector(".item-pkgs");
  const qtyIn = row.querySelector(".item-qty");
  const weightIn = row.querySelector(".item-weight");
  const pmtIn = row.querySelector(".item-pmt");
  const amountIn = row.querySelector(".item-amount");
  const removeBtn = row.querySelector(".btn-remove-item");

  function refreshParent() {
    if (docType === "lr") {
      readLrStateFromForm();
    } else {
      readMemoStateFromForm();
    }
    updateLivePreview();
  }

  function onRowInput() {
    const w = parseFloat(weightIn.value) || 0;
    const r = parseFloat(pmtIn.value) || 0;
    if (w > 0 && r > 0) {
      amountIn.value = Math.round(w * r);
    }
    refreshParent();
  }

  weightIn.addEventListener("input", onRowInput);
  pmtIn.addEventListener("input", onRowInput);
  descIn.addEventListener("input", refreshParent);
  pkgsIn.addEventListener("input", refreshParent);
  qtyIn.addEventListener("input", refreshParent);
  amountIn.addEventListener("input", refreshParent);

  removeBtn.addEventListener("click", () => {
    row.remove();
    refreshParent();
  });

  return row;
}

function collectGoodsItemsRows(docType = "memo") {
  const container = document.getElementById(docType === "lr" ? "lr-goods-items-container" : "goods-items-container");
  if (!container) return [];
  const rows = container.querySelectorAll(".goods-item-row");
  const items = [];
  rows.forEach(r => {
    const desc = (r.querySelector(".item-desc").value || "").trim();
    const pkgs = (r.querySelector(".item-pkgs").value || "").trim();
    const qty = (r.querySelector(".item-qty").value || "").trim();
    const weight = (r.querySelector(".item-weight").value || "").trim();
    const ratePmt = (r.querySelector(".item-pmt").value || "").trim();
    const amount = (r.querySelector(".item-amount").value || "").trim();
    if (desc || weight || qty || pkgs) {
      items.push({ desc, pkgs, qty, weight, ratePmt, amount });
    }
  });
  return items;
}

// --- MEMO <-> LR BIDIRECTIONAL SYNC HELPERS ---

function isAutoSyncEnabled() {
  const el = document.getElementById("toggle-memo-lr-sync");
  if (el) return el.checked;
  return localStorage.getItem("bkt_auto_sync_memo_lr") !== "false";
}

function initAutoSyncPreference() {
  const el = document.getElementById("toggle-memo-lr-sync");
  if (!el) return;
  const saved = localStorage.getItem("bkt_auto_sync_memo_lr");
  el.checked = saved !== "false";
  el.addEventListener("change", () => {
    localStorage.setItem("bkt_auto_sync_memo_lr", el.checked ? "true" : "false");
    showToast(el.checked ? "🔗 Memo ↔ LR Auto-Sync enabled" : "Auto-Sync paused (independent forms)", "info");
  });
}

function mapPaymentMode(mode, toType) {
  if (!mode) return "";
  if (toType === "lr") {
    return mode === "TO BE BILLED" ? "TBB" : mode;
  }
  return mode === "TBB" ? "TO BE BILLED" : mode;
}

function cloneExtraItems(items) {
  if (!Array.isArray(items)) return [];
  return items.map(it => ({ ...it }));
}

function syncMemoToLr(sourceMemo = activeBilty) {
  if (!sourceMemo) return;
  if (sourceMemo.challanNo) {
    activeLr.cnNo = sourceMemo.challanNo;
    activeLr.challanNo = sourceMemo.challanNo;
  }
  activeLr.date = sourceMemo.date || activeLr.date;
  activeLr.from = sourceMemo.from || "";
  activeLr.to = sourceMemo.to || "";
  activeLr.consignor = sourceMemo.consignor || "";
  activeLr.consignee = sourceMemo.consignee || "";
  activeLr.consigneeAddress = sourceMemo.address || "";
  if (!activeLr.consignorAddress || activeLr.consignorAddress === activeLr._lastSyncedAddress) {
    activeLr.consignorAddress = sourceMemo.address || "";
  }
  activeLr._lastSyncedAddress = sourceMemo.address || "";
  if (sourceMemo._gstinSource === "consignee" && !activeLr.consignorGstin) {
    activeLr.consigneeGstin = sourceMemo.partyGstin || "";
  } else {
    activeLr.consignorGstin = sourceMemo.partyGstin || "";
  }
  activeLr.vehicleNo = sourceMemo.truckNo || "";
  activeLr.truckNo = sourceMemo.truckNo || "";
  activeLr.invoiceNo = sourceMemo.invoiceNo || "";
  activeLr.invoiceDate = sourceMemo.invoiceDate || "";
  activeLr.goodsValue = sourceMemo.invoiceValue || "";
  activeLr.descriptionOfGoods = sourceMemo.oneTruckLoad || "";
  activeLr.packages = sourceMemo.packages || "";
  activeLr.quantity = sourceMemo.quantity || "";
  activeLr.extraItems = cloneExtraItems(sourceMemo.extraItems);
  const cleanWt = (sourceMemo.actualWeight || "").toString().replace(/\s*MT\s*$/i, "").trim();
  activeLr.actualWeight = cleanWt;
  if (!activeLr.chargedWeight || activeLr.chargedWeight === activeLr._lastSyncedWeight) {
    activeLr.chargedWeight = cleanWt;
  }
  activeLr._lastSyncedWeight = cleanWt;
  activeLr.freightType = sourceMemo.freightType || "PMT";
  activeLr.ratePmt = sourceMemo.ratePmt || "";
  activeLr.guaranteeCharge = sourceMemo.guaranteeCharge || "";
  activeLr.freightAmount = sourceMemo.freightAmount || "";
  activeLr.advance = sourceMemo.advance || "";
  const due = calculateMemoBalanceDue(sourceMemo);
  activeLr.balanceFreight = (parseMoneyAmount(sourceMemo.freightAmount) > 0 || parseMoneyAmount(sourceMemo.guaranteeCharge) > 0 || parseMoneyAmount(sourceMemo.advance) > 0)
    ? String(due)
    : "";
  activeLr.paymentType = mapPaymentMode(sourceMemo.paymentType || "TO PAY", "lr");
  activeLr.ownerName = sourceMemo.ownerName || "";
  activeLr.ownerPhone = sourceMemo.ownerPhone || "";
  activeLr.ownerAddress = sourceMemo.ownerAddress || activeLr.ownerAddress || "";
  activeLr.driverName = sourceMemo.driverName || "";
  activeLr.driverLicense = sourceMemo.driverLicense || "";
  activeLr.driverAddress = sourceMemo.driverAddress || activeLr.driverAddress || "";
}

function syncLrToMemo(sourceLr = activeLr) {
  if (!sourceLr) return;
  const serial = sourceLr.cnNo || sourceLr.challanNo;
  if (serial) {
    activeBilty.challanNo = serial;
  }
  activeBilty.date = sourceLr.date || activeBilty.date;
  activeBilty.from = sourceLr.from || "";
  activeBilty.to = sourceLr.to || "";
  activeBilty.consignor = sourceLr.consignor || "";
  activeBilty.consignee = sourceLr.consignee || "";
  activeBilty.address = sourceLr.consigneeAddress || sourceLr.consignorAddress || "";
  activeBilty._gstinSource = (!sourceLr.consignorGstin && sourceLr.consigneeGstin) ? "consignee" : "consignor";
  activeBilty.partyGstin = sourceLr.consignorGstin || sourceLr.consigneeGstin || "";
  activeBilty.truckNo = sourceLr.vehicleNo || sourceLr.truckNo || "";
  activeBilty.invoiceNo = sourceLr.invoiceNo || "";
  activeBilty.invoiceDate = sourceLr.invoiceDate || "";
  activeBilty.invoiceValue = sourceLr.goodsValue || "";
  activeBilty.oneTruckLoad = sourceLr.descriptionOfGoods || "";
  activeBilty.packages = sourceLr.packages || "";
  activeBilty.quantity = sourceLr.quantity || "";
  activeBilty.extraItems = cloneExtraItems(sourceLr.extraItems);
  activeBilty.actualWeight = (sourceLr.actualWeight || sourceLr.chargedWeight || "").toString().replace(/\s*MT\s*$/i, "").trim();
  activeBilty.freightType = sourceLr.freightType || "PMT";
  activeBilty.ratePmt = sourceLr.ratePmt || "";
  activeBilty.guaranteeCharge = sourceLr.guaranteeCharge || "";
  activeBilty.freightAmount = sourceLr.freightAmount || "";
  activeBilty.advance = sourceLr.advance || "";
  activeBilty.balance = calculateMemoBalanceDue(activeBilty);
  activeBilty.paymentType = mapPaymentMode(sourceLr.paymentType || "TO PAY", "memo");
  activeBilty.ownerName = sourceLr.ownerName || "";
  activeBilty.ownerPhone = sourceLr.ownerPhone || "";
  if (sourceLr.ownerAddress !== undefined) activeBilty.ownerAddress = sourceLr.ownerAddress || "";
  activeBilty.driverName = sourceLr.driverName || "";
  activeBilty.driverLicense = sourceLr.driverLicense || "";
  if (sourceLr.driverAddress !== undefined) activeBilty.driverAddress = sourceLr.driverAddress || "";
}

function loadDocumentForSyncedCopy(sourceId, targetType) {
  const item = getBiltyById(sourceId);
  initNewBilty();
  initNewLr();
  if (!item) {
    showToast("Source record not found.", "error");
    return;
  }
  const serial = parseInt(item.cnNo || item.challanNo, 10) || getNextChallanNumber();
  const existingTarget = getBiltyByChallanNo(serial, targetType);

  if (targetType === "lr") {
    activeBilty = JSON.parse(JSON.stringify(item));
    activeBilty.challanNo = serial;
    if (existingTarget) {
      activeLr = JSON.parse(JSON.stringify(existingTarget));
    }
    activeLr.cnNo = serial;
    activeLr.challanNo = serial;
    syncMemoToLr(activeBilty);
    fillMemoFormFromState();
    fillLrFormFromState();
    showToast(`Synced Receipt #${serial}: Freight Memo ➔ Lorry Receipt`, "success");
  } else {
    activeLr = JSON.parse(JSON.stringify(item));
    activeLr.cnNo = serial;
    activeLr.challanNo = serial;
    if (existingTarget) {
      activeBilty = JSON.parse(JSON.stringify(existingTarget));
    }
    activeBilty.challanNo = serial;
    syncLrToMemo(activeLr);
    fillLrFormFromState();
    fillMemoFormFromState();
    showToast(`Synced Receipt #${serial}: Lorry Receipt ➔ Freight Memo`, "success");
  }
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

  // Party Invoice
  if (document.getElementById("field-invoice-no")) activeBilty.invoiceNo = document.getElementById("field-invoice-no").value.trim();
  if (document.getElementById("field-invoice-date")) activeBilty.invoiceDate = document.getElementById("field-invoice-date").value;
  if (document.getElementById("field-invoice-value")) activeBilty.invoiceValue = document.getElementById("field-invoice-value").value;

  // Main Commodity
  activeBilty.oneTruckLoad = document.getElementById("field-one-truck-load").value.trim();
  if (document.getElementById("field-packages")) activeBilty.packages = document.getElementById("field-packages").value.trim();
  if (document.getElementById("field-quantity")) activeBilty.quantity = document.getElementById("field-quantity").value.trim();
  activeBilty.actualWeight = document.getElementById("field-actual-weight").value.trim();
  if (document.getElementById("field-rate-pmt")) activeBilty.ratePmt = document.getElementById("field-rate-pmt").value.trim();
  if (document.getElementById("field-freight-type")) activeBilty.freightType = document.getElementById("field-freight-type").value;

  // Collect Extra Items
  activeBilty.extraItems = collectGoodsItemsRows();

  // Rate PMT Auto Calculation (with safe manual fallback)
  const isPmt = activeBilty.freightType === "PMT";
  const fInput = document.getElementById("field-freight");
  if (isPmt) {
    let totalCalcFreight = 0;
    const mainWeight = parseFloat(activeBilty.actualWeight) || 0;
    const mainRate = parseFloat(activeBilty.ratePmt) || 0;
    if (mainWeight > 0 && mainRate > 0) {
      totalCalcFreight += Math.round(mainWeight * mainRate);
    }
    activeBilty.extraItems.forEach(item => {
      const w = parseFloat(item.weight) || 0;
      const r = parseFloat(item.ratePmt) || mainRate;
      if (item.amount) {
        totalCalcFreight += parseFloat(item.amount) || 0;
      } else if (w > 0 && r > 0) {
        totalCalcFreight += Math.round(w * r);
      }
    });

    if (totalCalcFreight > 0 && fInput && document.activeElement !== fInput) {
      fInput.value = totalCalcFreight;
    }
  }
  activeBilty.freightAmount = fInput ? fInput.value : "";

  activeBilty.shortage = document.getElementById("field-shortage").value;
  activeBilty.advance = document.getElementById("field-advance").value;
  activeBilty.guaranteeCharge = document.getElementById("field-guarantee-charge") ? document.getElementById("field-guarantee-charge").value : "";
  activeBilty.paymentType = document.getElementById("field-payment-type").value;
  activeBilty.risk = document.getElementById("field-risk").value.trim();
  activeBilty.truckNo = document.getElementById("field-truck-no").value.trim().toUpperCase();
  activeBilty.ownerName = document.getElementById("field-owner-name").value.trim();
  activeBilty.ownerAddress = document.getElementById("field-owner-address").value.trim();
  activeBilty.ownerPhone = document.getElementById("field-owner-phone").value.trim();
  activeBilty.driverName = document.getElementById("field-driver-name").value.trim();
  activeBilty.driverLicense = document.getElementById("field-driver-license").value.trim().toUpperCase();
  activeBilty.driverAddress = document.getElementById("field-driver-address").value.trim();
  activeBilty.balance = calculateMemoBalanceDue(activeBilty);
  updateMemoBalanceHint();

  if (isAutoSyncEnabled()) {
    syncMemoToLr(activeBilty);
  }
}

function fillLrFormFromState() {
  const cnInput = document.getElementById("field-lr-cn-no");
  if (!cnInput) return;

  cnInput.value = activeLr.cnNo || "";
  cnInput.readOnly = isLrNumberLocked;
  const btnUnlockLr = document.getElementById("btn-unlock-lr-number");
  if (btnUnlockLr) btnUnlockLr.textContent = isLrNumberLocked ? "Change number" : "Lock";

  document.getElementById("field-lr-date").value = activeLr.date || "";
  document.getElementById("field-lr-delivery-type").value = activeLr.deliveryType || "";
  document.getElementById("field-lr-from").value = activeLr.from || "";
  document.getElementById("field-lr-to").value = activeLr.to || "";

  document.getElementById("field-lr-consignor").value = activeLr.consignor || "";
  document.getElementById("field-lr-consignee").value = activeLr.consignee || "";
  document.getElementById("field-lr-consignor-addr").value = activeLr.consignorAddress || "";
  document.getElementById("field-lr-consignee-addr").value = activeLr.consigneeAddress || "";
  document.getElementById("field-lr-consignor-gstin").value = activeLr.consignorGstin || "";
  document.getElementById("field-lr-consignee-gstin").value = activeLr.consigneeGstin || "";

  document.getElementById("field-lr-gst-payable").value = activeLr.gstPayableBy || "";
  document.getElementById("field-lr-gst-responsible-gstin").value = activeLr.gstPayableGstin || "";

  document.getElementById("field-lr-vehicle-no").value = activeLr.vehicleNo || activeLr.truckNo || "";
  document.getElementById("field-lr-eway-bill").value = activeLr.ewayBillNo || "";
  document.getElementById("field-lr-eway-validity").value = activeLr.ewayBillValidity || "";
  document.getElementById("field-lr-invoice-no").value = activeLr.invoiceNo || "";
  document.getElementById("field-lr-invoice-date").value = activeLr.invoiceDate || "";

  document.getElementById("field-lr-packages").value = activeLr.packages || "";
  if (document.getElementById("field-lr-quantity")) document.getElementById("field-lr-quantity").value = activeLr.quantity || "";
  document.getElementById("field-lr-description").value = activeLr.descriptionOfGoods || "";
  document.getElementById("field-lr-actual-weight").value = activeLr.actualWeight || "";
  document.getElementById("field-lr-gross-weight").value = activeLr.grossWeight || "";
  document.getElementById("field-lr-charged-weight").value = activeLr.chargedWeight || "";
  document.getElementById("field-lr-weight-unit").value = activeLr.weightUnit || "MT";
  document.getElementById("field-lr-goods-value").value = activeLr.goodsValue || "";

  if (document.getElementById("field-lr-freight-type")) document.getElementById("field-lr-freight-type").value = activeLr.freightType || "PMT";
  if (document.getElementById("field-lr-rate-pmt")) document.getElementById("field-lr-rate-pmt").value = activeLr.ratePmt || "";
  if (document.getElementById("field-lr-guarantee-charge")) document.getElementById("field-lr-guarantee-charge").value = activeLr.guaranteeCharge || "";
  document.getElementById("field-lr-freight").value = activeLr.freightAmount || "";
  document.getElementById("field-lr-advance").value = activeLr.advance || "";
  document.getElementById("field-lr-balance").value = activeLr.balanceFreight || "";
  document.getElementById("field-lr-payment-type").value = activeLr.paymentType || "";

  renderGoodsItemsRows("lr");

  document.getElementById("field-lr-insurance-type").value = activeLr.insuranceType || "not_insured";
  document.getElementById("field-lr-insurance-company").value = activeLr.insuranceCompany || "";
  document.getElementById("field-lr-insurance-policy").value = activeLr.insurancePolicyNo || "";
  const insDateEl = document.getElementById("field-lr-insurance-date");
  if (insDateEl) insDateEl.value = activeLr.insuranceDate || "";
  document.getElementById("field-lr-insurance-amount").value = activeLr.insuranceAmount || "";
  document.getElementById("field-lr-insurance-risk").value = activeLr.insuranceRisk || "";
  document.getElementById("field-lr-remarks").value = activeLr.remarks || "";

  document.getElementById("field-lr-driver-name").value = activeLr.driverName || "";
  document.getElementById("field-lr-driver-license").value = activeLr.driverLicense || "";
  document.getElementById("field-lr-owner-name").value = activeLr.ownerName || "";
  document.getElementById("field-lr-owner-phone").value = activeLr.ownerPhone || "";

  toggleLrInsuranceFields();
  validateLrNumberInput();
  validateLrFieldFeedback();
}

function readLrStateFromForm() {
  const cnEl = document.getElementById("field-lr-cn-no");
  if (!cnEl) return;

  activeLr.cnNo = parseInt(cnEl.value, 10) || activeLr.cnNo;
  activeLr.challanNo = activeLr.cnNo;
  activeLr.date = document.getElementById("field-lr-date").value;
  activeLr.deliveryType = document.getElementById("field-lr-delivery-type").value;
  activeLr.from = document.getElementById("field-lr-from").value.trim();
  activeLr.to = document.getElementById("field-lr-to").value.trim();

  activeLr.consignor = document.getElementById("field-lr-consignor").value.trim();
  activeLr.consignee = document.getElementById("field-lr-consignee").value.trim();
  activeLr.consignorAddress = document.getElementById("field-lr-consignor-addr").value.trim();
  activeLr.consigneeAddress = document.getElementById("field-lr-consignee-addr").value.trim();
  activeLr.consignorGstin = document.getElementById("field-lr-consignor-gstin").value.trim().toUpperCase();
  activeLr.consigneeGstin = document.getElementById("field-lr-consignee-gstin").value.trim().toUpperCase();

  activeLr.gstPayableBy = document.getElementById("field-lr-gst-payable").value;
  activeLr.gstPayableGstin = document.getElementById("field-lr-gst-responsible-gstin").value.trim().toUpperCase();

  activeLr.vehicleNo = document.getElementById("field-lr-vehicle-no").value.trim().toUpperCase();
  activeLr.truckNo = activeLr.vehicleNo;
  activeLr.ewayBillNo = document.getElementById("field-lr-eway-bill").value.trim();
  activeLr.ewayBillValidity = document.getElementById("field-lr-eway-validity").value;
  activeLr.invoiceNo = document.getElementById("field-lr-invoice-no").value.trim();
  activeLr.invoiceDate = document.getElementById("field-lr-invoice-date").value;

  activeLr.packages = document.getElementById("field-lr-packages").value.trim();
  activeLr.quantity = document.getElementById("field-lr-quantity") ? document.getElementById("field-lr-quantity").value.trim() : "";
  activeLr.descriptionOfGoods = document.getElementById("field-lr-description").value.trim();
  activeLr.extraItems = collectGoodsItemsRows("lr");
  activeLr.actualWeight = document.getElementById("field-lr-actual-weight").value.trim();
  activeLr.grossWeight = document.getElementById("field-lr-gross-weight").value.trim();
  activeLr.chargedWeight = document.getElementById("field-lr-charged-weight").value.trim();
  activeLr.weightUnit = document.getElementById("field-lr-weight-unit").value;
  activeLr.goodsValue = document.getElementById("field-lr-goods-value").value.trim();

  activeLr.freightType = document.getElementById("field-lr-freight-type") ? document.getElementById("field-lr-freight-type").value : "PMT";
  activeLr.ratePmt = document.getElementById("field-lr-rate-pmt") ? document.getElementById("field-lr-rate-pmt").value.trim() : "";
  activeLr.guaranteeCharge = document.getElementById("field-lr-guarantee-charge") ? document.getElementById("field-lr-guarantee-charge").value.trim() : "";

  const lrFInput = document.getElementById("field-lr-freight");
  if (activeLr.freightType === "PMT") {
    let calcLrFreight = 0;
    const baseWt = parseMoneyAmount(activeLr.chargedWeight) || parseMoneyAmount(activeLr.actualWeight);
    const baseRate = parseMoneyAmount(activeLr.ratePmt);
    if (baseWt > 0 && baseRate > 0) {
      calcLrFreight += Math.round(baseWt * baseRate);
    }
    activeLr.extraItems.forEach(item => {
      const w = parseMoneyAmount(item.weight);
      const r = parseMoneyAmount(item.ratePmt) || baseRate;
      if (item.amount) {
        calcLrFreight += parseMoneyAmount(item.amount);
      } else if (w > 0 && r > 0) {
        calcLrFreight += Math.round(w * r);
      }
    });
    if (calcLrFreight > 0 && lrFInput && document.activeElement !== lrFInput) {
      lrFInput.value = calcLrFreight;
    }
  }

  activeLr.freightAmount = lrFInput ? lrFInput.value.trim() : "";
  activeLr.advance = document.getElementById("field-lr-advance").value.trim();
  const lrBalEl = document.getElementById("field-lr-balance");
  if (lrBalEl && document.activeElement !== lrBalEl) {
    const fAmt = parseMoneyAmount(activeLr.freightAmount);
    const gAmt = parseMoneyAmount(activeLr.guaranteeCharge);
    const aAmt = parseMoneyAmount(activeLr.advance);
    if (fAmt > 0 || gAmt > 0 || aAmt > 0) {
      lrBalEl.value = String(Math.max(0, fAmt + gAmt - aAmt));
    } else {
      lrBalEl.value = "";
    }
  }
  activeLr.balanceFreight = lrBalEl ? lrBalEl.value.trim() : "";
  activeLr.paymentType = document.getElementById("field-lr-payment-type").value;

  activeLr.insuranceType = document.getElementById("field-lr-insurance-type").value;
  activeLr.insuranceCompany = document.getElementById("field-lr-insurance-company").value.trim();
  activeLr.insurancePolicyNo = document.getElementById("field-lr-insurance-policy").value.trim();
  const insDateEl = document.getElementById("field-lr-insurance-date");
  activeLr.insuranceDate = insDateEl ? insDateEl.value : "";
  activeLr.insuranceAmount = document.getElementById("field-lr-insurance-amount").value.trim();
  activeLr.insuranceRisk = document.getElementById("field-lr-insurance-risk").value.trim();
  activeLr.remarks = document.getElementById("field-lr-remarks").value.trim();

  activeLr.driverName = document.getElementById("field-lr-driver-name").value.trim();
  activeLr.driverLicense = document.getElementById("field-lr-driver-license").value.trim().toUpperCase();
  activeLr.ownerName = document.getElementById("field-lr-owner-name").value.trim();
  activeLr.ownerPhone = document.getElementById("field-lr-owner-phone").value.trim();

  if (isAutoSyncEnabled()) {
    syncLrToMemo(activeLr);
  }
}

function toggleLrInsuranceFields() {
  const insEl = document.getElementById("field-lr-insurance-type");
  if (!insEl) return;
  const type = insEl.value;
  const compGroup = document.getElementById("lr-ins-company-group");
  const detailsRow = document.getElementById("lr-ins-details-row");
  if (type === "insured") {
    if (compGroup) compGroup.style.display = "block";
    if (detailsRow) detailsRow.style.display = "grid";
  } else {
    if (compGroup) compGroup.style.display = "none";
    if (detailsRow) detailsRow.style.display = "none";
  }
}

function isValidGSTIN(val) {
  if (!val) return true;
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i.test(val.trim());
}

function isValidVehicleNo(val) {
  if (!val) return true;
  const clean = val.replace(/[\s-]/g, "").toUpperCase();
  return /^[A-Z]{2}[0-9]{1,2}[A-Z]{0,3}[0-9]{4}$/.test(clean);
}

function isValidEwayBill(val) {
  if (!val) return true;
  return /^\d{12}$/.test(val.replace(/\s/g, ""));
}

function validateLrNumberInput() {
  const input = document.getElementById("field-lr-cn-no");
  const hint = document.getElementById("lr-cn-warning-hint");
  if (!input || !hint) return true;

  const val = parseInt(input.value, 10);
  if (isNaN(val) || val <= 0) {
    hint.textContent = "Please enter a valid CN Number.";
    hint.className = "form-hint error";
    return false;
  }

  const status = checkChallanNumberStatus(val, "lr", activeLr.id);
  if (status.isUsed) {
    hint.textContent = `⚠️ Warning: ${status.message}`;
    hint.className = "form-hint error";
    return false;
  } else {
    hint.textContent = `CN No. ${val} is available.`;
    hint.className = "form-hint success";
    return true;
  }
}

function validateLrFieldFeedback() {
  const checkHint = (inputId, hintId, validFn, okMsg, errMsg) => {
    const inp = document.getElementById(inputId);
    const h = document.getElementById(hintId);
    if (!inp || !h) return;
    const val = inp.value.trim();
    if (!val) {
      h.textContent = "";
      h.className = "form-hint";
      return;
    }
    if (validFn(val)) {
      h.textContent = okMsg;
      h.className = "form-hint success";
    } else {
      h.textContent = errMsg;
      h.className = "form-hint error";
    }
  };

  checkHint("field-lr-consignor-gstin", "lr-consignor-gstin-hint", isValidGSTIN, "Valid 15-char GSTIN", "Invalid GSTIN format (15 chars required)");
  checkHint("field-lr-consignee-gstin", "lr-consignee-gstin-hint", isValidGSTIN, "Valid 15-char GSTIN", "Invalid GSTIN format (15 chars required)");
  checkHint("field-lr-gst-responsible-gstin", "lr-gst-responsible-gstin-hint", isValidGSTIN, "Valid 15-char GSTIN", "Invalid GSTIN format");
  checkHint("field-lr-vehicle-no", "lr-vehicle-hint", isValidVehicleNo, "Valid Vehicle No.", "Format expected: e.g. JH10BZ4512");
  checkHint("field-lr-eway-bill", "lr-eway-hint", isValidEwayBill, "Valid 12-digit E-Way Bill", "Must be exactly 12 digits");
}

function setupEventListeners() {
  // Document Type Tabs
  const tabMemo = document.getElementById("tab-doc-memo");
  const tabLr = document.getElementById("tab-doc-lr");
  if (tabMemo) tabMemo.addEventListener("click", () => switchDocType("memo"));
  if (tabLr) tabLr.addEventListener("click", () => switchDocType("lr"));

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

  const lrForm = document.getElementById("lr-form");
  if (lrForm) {
    const syncLr = () => {
      readLrStateFromForm();
      const fVal = parseMoneyAmount(document.getElementById("field-lr-freight").value);
      const gVal = parseMoneyAmount(document.getElementById("field-lr-guarantee-charge") ? document.getElementById("field-lr-guarantee-charge").value : 0);
      const aVal = parseMoneyAmount(document.getElementById("field-lr-advance").value);
      const balEl = document.getElementById("field-lr-balance");
      if ((fVal > 0 || gVal > 0 || aVal > 0) && balEl && document.activeElement !== balEl) {
        const bal = Math.max(0, fVal + gVal - aVal);
        balEl.value = bal.toString();
        activeLr.balanceFreight = balEl.value;
      } else if (!fVal && !gVal && !aVal && balEl && document.activeElement !== balEl) {
        balEl.value = "";
        activeLr.balanceFreight = "";
      }
      if (isAutoSyncEnabled()) {
        syncLrToMemo(activeLr);
      }
      validateLrNumberInput();
      validateLrFieldFeedback();
      updateLivePreview();
    };
    lrForm.addEventListener("input", syncLr);
    lrForm.addEventListener("change", syncLr);
  }

  const lrInsSelect = document.getElementById("field-lr-insurance-type");
  if (lrInsSelect) {
    lrInsSelect.addEventListener("change", () => {
      toggleLrInsuranceFields();
      readLrStateFromForm();
      updateLivePreview();
    });
  }

  // Unlock Challan Number (with confirmation)
  const btnUnlock = document.getElementById("btn-unlock-number");
  if (btnUnlock) {
    btnUnlock.addEventListener("click", () => {
      const input = document.getElementById("field-challan-no");
      if (isNumberLocked) {
        if (confirm("Are you sure you want to manually change the Challan Number?")) {
          isNumberLocked = false;
          input.readOnly = false;
          btnUnlock.textContent = "Lock Number";
          input.focus();
          showToast("Challan number unlocked for manual edit.", "info");
        }
      } else {
        isNumberLocked = true;
        input.readOnly = true;
        btnUnlock.textContent = "Change Number";
        updateChallanWarningHint();
      }
    });
  }

  // Unlock LR CN Number (with confirmation)
  const btnUnlockLr = document.getElementById("btn-unlock-lr-number");
  if (btnUnlockLr) {
    btnUnlockLr.addEventListener("click", () => {
      const input = document.getElementById("field-lr-cn-no");
      if (isLrNumberLocked) {
        if (confirm("Are you sure you want to manually change the LR CN Number?")) {
          isLrNumberLocked = false;
          input.readOnly = false;
          btnUnlockLr.textContent = "Lock";
          input.focus();
          showToast("CN number unlocked for manual edit.", "info");
        }
      } else {
        isLrNumberLocked = true;
        input.readOnly = true;
        btnUnlockLr.textContent = "Change number";
        validateLrNumberInput();
      }
    });
  }

  // Reset / New Document
  const btnAddGoodsRow = document.getElementById("btn-add-goods-row");
  if (btnAddGoodsRow) {
    btnAddGoodsRow.addEventListener("click", () => {
      const container = document.getElementById("goods-items-container");
      if (container) {
        const newRow = createGoodsItemRowElement({}, "memo");
        container.appendChild(newRow);
        const descInput = newRow.querySelector(".item-desc");
        if (descInput) descInput.focus();
        readMemoStateFromForm();
        updateLivePreview();
      }
    });
  }

  const btnAddLrGoodsRow = document.getElementById("btn-add-lr-goods-row");
  if (btnAddLrGoodsRow) {
    btnAddLrGoodsRow.addEventListener("click", () => {
      const container = document.getElementById("lr-goods-items-container");
      if (container) {
        const newRow = createGoodsItemRowElement({}, "lr");
        container.appendChild(newRow);
        const descInput = newRow.querySelector(".item-desc");
        if (descInput) descInput.focus();
        readLrStateFromForm();
        updateLivePreview();
      }
    });
  }

  const btnSyncOtherDoc = document.getElementById("btn-sync-other-doc");
  if (btnSyncOtherDoc) {
    btnSyncOtherDoc.addEventListener("click", () => {
      if (currentDocType === "memo") {
        readMemoStateFromForm();
        syncMemoToLr(activeBilty);
        currentDocType = "lr";
        currentViewCopy = "all";
        fillLrFormFromState();
        applyDocTypeUI();
        updateLivePreview();
        updateChallanPill();
        showToast("⇄ Synced all fields from Freight Memo to Lorry Receipt!", "success");
      } else {
        readLrStateFromForm();
        syncLrToMemo(activeLr);
        currentDocType = "memo";
        currentViewCopy = "all";
        fillMemoFormFromState();
        applyDocTypeUI();
        updateLivePreview();
        updateChallanPill();
        showToast("⇄ Synced all fields from Lorry Receipt to Freight Memo!", "success");
      }
    });
  }

  const fieldFreightType = document.getElementById("field-freight-type");
  if (fieldFreightType) {
    fieldFreightType.addEventListener("change", () => {
      readMemoStateFromForm();
      updateLivePreview();
    });
  }

  const btnReset = document.getElementById("btn-reset-form");
  if (btnReset) {
    btnReset.addEventListener("click", () => {
      const label = currentDocType === "lr" ? "Lorry Receipt (LR)" : "Freight Memo";
      if (confirm(`Clear this form and start a new ${label}?`)) {
        if (isAutoSyncEnabled()) {
          initNewBilty();
          initNewLr();
          showToast("New blank Memo & LR ready.", "info");
        } else if (currentDocType === "lr") {
          initNewLr();
          showToast("New blank LR ready.", "info");
        } else {
          initNewBilty();
          showToast("New blank bilty ready.", "info");
        }
        updateLivePreview();
        updateChallanPill();
      }
    });
  }

  // Save Bilty / LR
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
    btnPrintSingle.addEventListener("click", openPrintSingleModal);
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
      const typeSelect = document.getElementById("manual-skip-type");
      if (typeSelect) typeSelect.value = currentDocType;
      const nextNo = currentDocType === "lr" ? getNextLrNumber() : getNextChallanNumber();
      const numInput = document.getElementById("manual-skip-number");
      if (numInput) numInput.value = nextNo;
      if (modal) modal.classList.add("active");
    });
  }

  const manualTypeSelect = document.getElementById("manual-skip-type");
  if (manualTypeSelect) {
    manualTypeSelect.addEventListener("change", (e) => {
      const numInput = document.getElementById("manual-skip-number");
      if (numInput) {
        numInput.value = e.target.value === "lr" ? getNextLrNumber() : getNextChallanNumber();
      }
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

  // LR Autocomplete auto-fill for consignor, consignee & vehicle
  const lrConsignorInput = document.getElementById("field-lr-consignor");
  if (lrConsignorInput) {
    lrConsignorInput.addEventListener("change", (e) => {
      const party = getPartyByName(e.target.value.trim());
      if (party) {
        if (party.address && !document.getElementById("field-lr-consignor-addr").value) {
          document.getElementById("field-lr-consignor-addr").value = party.address;
        }
        if (party.gstin && !document.getElementById("field-lr-consignor-gstin").value) {
          document.getElementById("field-lr-consignor-gstin").value = party.gstin;
        }
        readLrStateFromForm();
        validateLrFieldFeedback();
        updateLivePreview();
      }
    });
  }

  const lrConsigneeInput = document.getElementById("field-lr-consignee");
  if (lrConsigneeInput) {
    lrConsigneeInput.addEventListener("change", (e) => {
      const party = getPartyByName(e.target.value.trim());
      if (party) {
        if (party.address && !document.getElementById("field-lr-consignee-addr").value) {
          document.getElementById("field-lr-consignee-addr").value = party.address;
        }
        if (party.gstin && !document.getElementById("field-lr-consignee-gstin").value) {
          document.getElementById("field-lr-consignee-gstin").value = party.gstin;
        }
        readLrStateFromForm();
        validateLrFieldFeedback();
        updateLivePreview();
      }
    });
  }

  const lrVehicleInput = document.getElementById("field-lr-vehicle-no");
  if (lrVehicleInput) {
    lrVehicleInput.addEventListener("change", (e) => {
      const veh = getVehicleByNumber(e.target.value.trim());
      if (veh) {
        if (veh.ownerName && !document.getElementById("field-lr-owner-name").value) {
          document.getElementById("field-lr-owner-name").value = veh.ownerName;
        }
        if (veh.ownerPhone && !document.getElementById("field-lr-owner-phone").value) {
          document.getElementById("field-lr-owner-phone").value = veh.ownerPhone;
        }
        if (veh.driverName && !document.getElementById("field-lr-driver-name").value) {
          document.getElementById("field-lr-driver-name").value = veh.driverName;
        }
        if (veh.driverLicense && !document.getElementById("field-lr-driver-license").value) {
          document.getElementById("field-lr-driver-license").value = veh.driverLicense;
        }
        readLrStateFromForm();
        validateLrFieldFeedback();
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

// --- SAVE BILTY / LORRY RECEIPT ---

function handleSaveBilty() {
  if (currentDocType === "lr") {
    handleSaveLr();
    return;
  }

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

  // Check clash (always exclude current editing ID)
  if (isChallanNumberUsed(activeBilty.challanNo, "memo", activeBilty.id)) {
    const nextAvail = getNextChallanNumber();
    if (confirm(`Challan No. ${activeBilty.challanNo} is already used!\n\nDo you want to automatically use the next available number: #${nextAvail}?`)) {
      activeBilty.challanNo = nextAvail;
      document.getElementById("field-challan-no").value = nextAvail;
    } else {
      return;
    }
  }

  activeBilty.docType = "memo";
  activeBilty.isTestPage = false;
  const saved = saveBilty(activeBilty);

  // Lock challan number on save
  isNumberLocked = true;
  document.getElementById("field-challan-no").readOnly = true;
  const btnUnlock = document.getElementById("btn-unlock-number");
  if (btnUnlock) btnUnlock.textContent = "Change Number";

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
  if (isAutoSyncEnabled()) {
    syncMemoToLr(saved);
    activeLr.docType = "lr";
    activeLr.isTestPage = false;
    activeLr.cnNo = saved.challanNo;
    activeLr.challanNo = saved.challanNo;
    if (!activeLr.id) {
      const existingLr = getBiltyByChallanNo(saved.challanNo, "lr");
      if (existingLr) activeLr.id = existingLr.id;
    }
    saveBilty(activeLr);
    isLrNumberLocked = true;
    showToast(`Serial #${saved.challanNo}: Freight Memo & Lorry Receipt synced and saved!`, "success");
  } else {
    showToast(`Freight Memo #${saved.challanNo} saved successfully!`, "success");
  }
  checkBackupReminder();

  // Prepare next serial pair
  setTimeout(() => {
    initNewBilty();
    if (isAutoSyncEnabled()) {
      initNewLr();
    }
    updateLivePreview();
    updateChallanPill();
  }, 600);
}

function handleSaveLr() {
  readLrStateFromForm();

  if (!activeLr.cnNo || isNaN(activeLr.cnNo)) {
    alert("Please enter a valid CN Number.");
    return;
  }
  if (!activeLr.date) {
    alert("Please select Date.");
    return;
  }
  if (!activeLr.from || !activeLr.to) {
    alert("Please enter both FROM and TO places.");
    return;
  }
  if (!activeLr.consignor || !activeLr.consignee) {
    alert("Please enter both Consignor and Consignee names.");
    return;
  }
  if (activeLr.consignorGstin && !isValidGSTIN(activeLr.consignorGstin)) {
    if (!confirm(`Consignor GSTIN "${activeLr.consignorGstin}" does not match 15-character GSTIN format.\n\nSave anyway?`)) return;
  }
  if (activeLr.consigneeGstin && !isValidGSTIN(activeLr.consigneeGstin)) {
    if (!confirm(`Consignee GSTIN "${activeLr.consigneeGstin}" does not match 15-character GSTIN format.\n\nSave anyway?`)) return;
  }
  if (activeLr.gstPayableGstin && !isValidGSTIN(activeLr.gstPayableGstin)) {
    if (!confirm(`Responsible Party GSTIN "${activeLr.gstPayableGstin}" does not match 15-character GSTIN format.\n\nSave anyway?`)) return;
  }
  if (activeLr.vehicleNo && !isValidVehicleNo(activeLr.vehicleNo)) {
    if (!confirm(`Vehicle No. "${activeLr.vehicleNo}" does not match standard format (e.g. JH10BZ4512).\n\nSave anyway?`)) return;
  }
  if (activeLr.ewayBillNo && !isValidEwayBill(activeLr.ewayBillNo)) {
    if (!confirm(`E-Way Bill No. "${activeLr.ewayBillNo}" must be 12 digits.\n\nSave anyway?`)) return;
  }

  if (isChallanNumberUsed(activeLr.cnNo, "lr", activeLr.id)) {
    const nextAvail = getNextLrNumber();
    if (confirm(`CN No. ${activeLr.cnNo} is already used!\n\nDo you want to automatically use the next available CN No.: #${nextAvail}?`)) {
      activeLr.cnNo = nextAvail;
      activeLr.challanNo = nextAvail;
      document.getElementById("field-lr-cn-no").value = nextAvail;
    } else {
      return;
    }
  }

  activeLr.docType = "lr";
  activeLr.isTestPage = false;
  const saved = saveBilty(activeLr);

  isLrNumberLocked = true;
  document.getElementById("field-lr-cn-no").readOnly = true;
  const btnUnlockLr = document.getElementById("btn-unlock-lr-number");
  if (btnUnlockLr) btnUnlockLr.textContent = "Change number";

  // Auto-save parties & vehicles to autocomplete database
  if (activeLr.consignor) {
    saveParty({
      name: activeLr.consignor,
      gstin: activeLr.consignorGstin || "",
      address: activeLr.consignorAddress || ""
    });
  }
  if (activeLr.consignee) {
    saveParty({
      name: activeLr.consignee,
      gstin: activeLr.consigneeGstin || "",
      address: activeLr.consigneeAddress || ""
    });
  }
  if (activeLr.vehicleNo || activeLr.truckNo) {
    saveVehicle({
      truckNo: activeLr.vehicleNo || activeLr.truckNo,
      ownerName: activeLr.ownerName || "",
      ownerPhone: activeLr.ownerPhone || "",
      ownerAddress: activeLr.ownerAddress || "",
      driverName: activeLr.driverName || "",
      driverLicense: activeLr.driverLicense || ""
    });
  }

  populateAutocompleteDatalists();
  if (isAutoSyncEnabled()) {
    syncLrToMemo(saved);
    const serial = saved.cnNo || saved.challanNo;
    activeBilty.docType = "memo";
    activeBilty.isTestPage = false;
    activeBilty.challanNo = serial;
    if (!activeBilty.id) {
      const existingMemo = getBiltyByChallanNo(serial, "memo");
      if (existingMemo) activeBilty.id = existingMemo.id;
    }
    saveBilty(activeBilty);
    isNumberLocked = true;
    showToast(`Serial #${serial}: Lorry Receipt & Freight Memo synced and saved!`, "success");
  } else {
    showToast(`Lorry Receipt CN #${saved.cnNo} saved successfully!`, "success");
  }
  checkBackupReminder();

  setTimeout(() => {
    initNewLr();
    if (isAutoSyncEnabled()) {
      initNewBilty();
    }
    updateLivePreview();
    updateChallanPill();
  }, 600);
}

// --- PRINT HANDLING ---

function handlePrintTestPage() {
  if (currentDocType === "lr") {
    const prevLr = JSON.parse(JSON.stringify(activeLr));
    const today = new Date().toISOString().slice(0, 10);

    // Dummy values for per-document fields only (real company profile comes from config)
    activeLr = {
      ...activeLr,
      cnNo: "TEST",
      challanNo: "TEST",
      isTestPage: true,
      date: today,
      deliveryType: "Door Delivery",
      from: "Govindpur, Dhanbad",
      to: "Ranchi, Jharkhand",
      consignor: "Maithan Steel & Power Ltd",
      consignee: "Ranchi Infra Projects Ltd",
      consignorAddress: "GT Road, Govindpur, Dhanbad - 828109",
      consigneeAddress: "Plot 45, Namkum Industrial Area, Ranchi",
      consignorGstin: "20AABCM1234F1Z5",
      consigneeGstin: "20AAACR5678K1Z8",
      gstPayableBy: "Consignee",
      vehicleNo: "JH10BZ4512",
      truckNo: "JH10BZ4512",
      ewayBillNo: "241009876543",
      ewayBillValidity: today,
      invoiceNo: "INV/TEST/001",
      invoiceDate: today,
      packages: "450 Bundles",
      descriptionOfGoods: "TMT Steel Rebars (Fe 550D) Grade",
      actualWeight: "25.400",
      grossWeight: "38.200",
      chargedWeight: "25.400",
      weightUnit: "MT",
      goodsValue: "1850000",
      freightAmount: "48000",
      advance: "12000",
      balanceFreight: "36000",
      paymentType: "TO PAY",
      insuranceType: "not_insured",
      remarks: "Test Sample Document • Seal Verification Only",
      ownerName: "Ramdhani Singh",
      ownerPhone: "9835123456",
      driverName: "Sanjay Kumar Yadav",
      driverLicense: "JH-1020180045612"
    };

    currentViewCopy = "all";
    document.querySelectorAll(".bilty-page").forEach(p => p.classList.remove("hide-in-print"));
    updateLivePreview();

    setTimeout(() => {
      window.print();
      setTimeout(() => {
        activeLr = prevLr;
        updateLivePreview();
        showToast("LR Test print finished. Counter was NOT advanced.", "info");
      }, 500);
    }, 200);
    return;
  }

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
    invoiceNo: "", invoiceDate: "", invoiceValue: "", ratePmt: "", freightType: "PMT", packages: "", quantity: "", extraItems: [],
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

function lockActiveDocumentNumber() {
  if (currentDocType === "lr") {
    isLrNumberLocked = true;
    const el = document.getElementById("field-lr-cn-no");
    if (el) el.readOnly = true;
    const btn = document.getElementById("btn-unlock-lr-number");
    if (btn) btn.textContent = "Change number";
  } else {
    isNumberLocked = true;
    const el = document.getElementById("field-challan-no");
    if (el) el.readOnly = true;
    const btn = document.getElementById("btn-unlock-number");
    if (btn) btn.textContent = "Change Number";
  }
}

function triggerPrintAllCopies() {
  if (currentDocType === "lr") {
    readLrStateFromForm();
    activeLr.isTestPage = false;
  } else {
    readMemoStateFromForm();
    activeBilty.isTestPage = false;
  }
  lockActiveDocumentNumber();
  currentViewCopy = "all";
  document.querySelectorAll(".bilty-page").forEach(p => p.classList.remove("hide-in-print"));
  updateLivePreview();
  setTimeout(() => {
    window.print();
  }, 150);
}

function openPrintSingleModal() {
  const modal = document.getElementById("modal-print-single");
  if (!modal) return;

  const modalBody = modal.querySelector(".modal-body");
  if (modalBody) {
    if (currentDocType === "lr") {
      modalBody.innerHTML = `
        <p style="margin-bottom: 14px; color:var(--text-muted);">Choose which individual copy of this Lorry Receipt you want to print on A4 landscape:</p>
        <div style="display:flex; flex-direction:column; gap:10px;">
          <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('consignor')">
            <span style="display:inline-block; width:16px; height:16px; background:#e0f2fe; border:1px solid #38bdf8; border-radius:3px; margin-right:8px;"></span>
            <strong>1. CONSIGNOR COPY</strong>
          </button>
          <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('consignee_office')">
            <span style="display:inline-block; width:16px; height:16px; background:#fce7f3; border:1px solid #f472b6; border-radius:3px; margin-right:8px;"></span>
            <strong>2. TRANSPORTER / OFFICE COPY</strong>
          </button>
          <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('lorry')">
            <span style="display:inline-block; width:16px; height:16px; background:#fef9c3; border:1px solid #facc15; border-radius:3px; margin-right:8px;"></span>
            <strong>3. LORRY / DRIVER COPY</strong>
          </button>
        </div>
      `;
    } else {
      modalBody.innerHTML = `
        <p style="margin-bottom: 14px; color:var(--text-muted);">Choose which individual copy of this Bilty you want to print on A4 landscape:</p>
        <div style="display:flex; flex-direction:column; gap:10px;">
          <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('transporter')">
            <span style="display:inline-block; width:16px; height:16px; background:#fce7f3; border:1px solid #f472b6; border-radius:3px; margin-right:8px;"></span>
            <strong>1. TRANSPORTER / OFFICE COPY</strong>
          </button>
          <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('driver')">
            <span style="display:inline-block; width:16px; height:16px; background:#fef9c3; border:1px solid #facc15; border-radius:3px; margin-right:8px;"></span>
            <strong>2. DRIVER / VEHICLE COPY</strong>
          </button>
          <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('consignor')">
            <span style="display:inline-block; width:16px; height:16px; background:#e0f2fe; border:1px solid #38bdf8; border-radius:3px; margin-right:8px;"></span>
            <strong>3. CONSIGNOR COPY</strong>
          </button>
        </div>
      `;
    }
  }

  modal.classList.add("active");
}

function triggerPrintSingleCopy(copyCode) {
  closeModal("modal-print-single");
  if (currentDocType === "lr") {
    readLrStateFromForm();
    activeLr.isTestPage = false;
  } else {
    readMemoStateFromForm();
    activeBilty.isTestPage = false;
  }
  lockActiveDocumentNumber();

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

  if (currentDocType === "lr") {
    const formattedDate = formatDateDisplay(activeLr.date);
    const freightWords = activeLr.freightAmount ? numberToIndianWords(activeLr.freightAmount) : "";
    const copiesLr = config.copiesLr || DEFAULT_CONFIG.copiesLr;

    container.innerHTML = copiesLr.map(copy =>
      generateSingleCopyLrHTML(copy, activeLr, formattedDate, freightWords, config)
    ).join("\n");
  } else {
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
  }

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
            <td class="col-desc-val">
              <strong>${escapeHtml(data.oneTruckLoad || '')}</strong>
              ${data.packages ? `<span style="margin-left:6px; font-size:12px; color:#111;">(${escapeHtml(data.packages)})</span>` : ''}
              ${data.quantity ? `<span style="margin-left:6px; font-size:12px; color:#111;">Qty: <strong>${escapeHtml(data.quantity)}</strong></span>` : ''}
              ${data.extraItems && data.extraItems.length > 0 ? `
                <div style="margin-top:2px; font-size:11px; line-height:1.18; border-top:0.75px dashed #94a3b8; padding-top:2px;">
                  ${data.extraItems.map((it, i) => `<div>${i + 2}. ${escapeHtml(it.desc || '')} ${it.pkgs ? `(${escapeHtml(it.pkgs)})` : ''} ${it.qty ? `Qty: ${escapeHtml(it.qty)}` : ''} ${it.weight ? `Wt: ${escapeHtml(it.weight)} MT` : ''} ${it.ratePmt ? `@ ₹${it.ratePmt}/MT` : ''}</div>`).join('')}
                </div>
              ` : ''}
            </td>
            <td class="col-freight" rowspan="6">
              <div class="freight-cell-wrapper">
                <div class="freight-amount-box">
                  ${data.ratePmt ? `<div style="font-size:11.5px; font-weight:700; color:#111; margin-bottom:1px;">Rate: ₹ ${formatIndianNumber(data.ratePmt)} / MT</div>` : ''}
                  <span class="freight-val">${data.freightAmount ? '₹ ' + formatIndianNumber(data.freightAmount) : ''}</span>
                  ${freightWords ? `<span class="freight-words">${escapeHtml(freightWords)}</span>` : ''}
                  ${(parseMoneyAmount(data.advance) > 0 || parseMoneyAmount(data.guaranteeCharge) > 0) ? `<div style="font-size:12px; color:#b91c1c; font-weight:800; margin-top:1px;">Bal Due: ₹ ${formatIndianNumber(calculateMemoBalanceDue(data))}</div>` : ''}
                </div>
                <div class="actual-weight-box">
                  <span class="actual-weight-label">Actual Weight :</span>
                  <span class="actual-weight-val">${escapeHtml(data.actualWeight || '')} ${data.actualWeight && !data.actualWeight.toLowerCase().includes('mt') && !isNaN(parseFloat(data.actualWeight)) ? 'MT' : ''}</span>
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
            <td class="col-desc-val party-gstin-cell">${escapeHtml((data.partyGstin || '').toUpperCase())}</td>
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
            <td class="col-desc-lbl">Party Invoice No. &amp; Date :</td>
            <td class="col-desc-val">${data.invoiceNo ? `${escapeHtml(data.invoiceNo)}${data.invoiceDate ? ' (Dt: ' + escapeHtml(formatDateDisplay(data.invoiceDate)) + ')' : ''}${data.invoiceValue ? ' &bull; Declared Val: ₹ ' + formatIndianNumber(data.invoiceValue) : ''}` : '<span class="value-dots"></span>'}</td>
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
          <div class="manager-sign-wrap" style="margin-right: 8mm;">
            <img src="${escapeHtml(config.managerSignPath || MANAGER_SIGN_DATA_URI)}" alt="Manager Signature" class="manager-sign-img">
            <span class="sign-title">Manager</span>
          </div>
        </div>
      </div>

      <div class="hindi-payment-note">नोट : वन विभाग की रशीद देख कर गाड़ी वाले को भुगतान कर देवें।</div>

      <!-- 9. Vehicle & Driver Bottom Details Section with Truck Illustration -->
      <div class="footer-details-grid">
        <div class="vehicle-left-col">
          <div class="mini-detail-row">
            <span class="mini-detail-label">Truck no.</span>
            <span class="mini-detail-val truck-no-val">${truckNoVal}</span>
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

/**
 * Formats bank details into a 4-row highlighted card for LR header display
 */
function formatHeaderBankDetailsHTML(bankDetailsStr, highlightBankBox = true) {
  const bankHighlightClass = (highlightBankBox !== false) ? "bank-yellow" : "bank-plain";
  const raw = bankDetailsStr || DEFAULT_CONFIG.bankDetails || "";
  const clean = raw.replace(/^BANK\s+DETAILS\s*:\s*/i, "").trim();
  const parts = clean.split(/\s*\|\s*/).map(p => p.trim()).filter(Boolean);

  let linesHTML = "";
  if (parts.length >= 2) {
    linesHTML = parts.map(part => {
      const idx = part.indexOf(":");
      if (idx > 0) {
        const lbl = part.substring(0, idx).trim();
        const val = part.substring(idx + 1).trim();
        return `<div class="header-bank-line"><span class="h-bank-lbl">${escapeHtml(lbl)}:</span><span class="h-bank-val">${escapeHtml(val)}</span></div>`;
      }
      return `<div class="header-bank-line"><span class="h-bank-val" style="width:100%; text-align:center;">${escapeHtml(part)}</span></div>`;
    }).join("");
  } else {
    linesHTML = `<div class="header-bank-line"><span class="h-bank-val" style="width:100%; text-align:center;">${escapeHtml(clean)}</span></div>`;
  }

  return `
    <div class="header-bank-box ${bankHighlightClass}">
      <div class="header-bank-title">BANK DETAILS</div>
      <div class="header-bank-body">
        ${linesHTML}
      </div>
    </div>
  `;
}

/**
 * Generates 1 exact page of Lorry Receipt (Consignor, Office, or Lorry Copy)
 * Matches approved LR screenshot design using single shared company profile.
 */
function generateSingleCopyLrHTML(copy, data, formattedDate, freightWords, config) {
  const isTest = (data.isTestPage === true || data.isTestPage === "true" || data.cnNo === "TEST" || data.challanNo === "TEST");
  const cnDisplay = isTest ? "TEST" : (data.cnNo || data.challanNo || "---");
  const phoneList = (config.phones && config.phones.length > 0) ? config.phones : DEFAULT_CONFIG.phones;
  const isBw = config.logoPrintMode === "bw";

  const headOffice = (config.headOffice && !config.headOffice.includes("Dhanbad Road"))
    ? config.headOffice
    : DEFAULT_CONFIG.headOffice;
  const branchOffice = (config.branchOffice && !config.branchOffice.includes("Mandi Gate"))
    ? config.branchOffice
    : DEFAULT_CONFIG.branchOffice;

  const ownerNameVal = data.ownerName ? escapeHtml(data.ownerName) : "&nbsp;";
  const ownerPhoneVal = data.ownerPhone ? escapeHtml(data.ownerPhone) : "&nbsp;";
  const driverNameVal = data.driverName ? escapeHtml(data.driverName) : "&nbsp;";
  const driverLicenseVal = data.driverLicense ? escapeHtml(data.driverLicense) : "&nbsp;";

  let insuranceHTML = "Not Insured &bull; Consignment carried at Owner's / Consignor's Risk";
  if (data.insuranceType === "insured") {
    const insDateDisp = data.insuranceDate ? formatDateDisplay(data.insuranceDate) : "";
    const parts = [];
    if (data.insuranceCompany) parts.push(`Insured with ${escapeHtml(data.insuranceCompany)}`);
    if (data.insurancePolicyNo) parts.push(`Policy: ${escapeHtml(data.insurancePolicyNo)}`);
    if (insDateDisp) parts.push(`Date: ${escapeHtml(insDateDisp)}`);
    if (data.insuranceAmount) parts.push(`Amount: ₹ ${formatIndianNumber(data.insuranceAmount)}`);
    if (data.insuranceRisk) parts.push(`Risk: ${escapeHtml(data.insuranceRisk)}`);
    insuranceHTML = parts.length ? parts.join(", ") : "Insured by Consignor";
  }

  const ewayValidityDisp = data.ewayBillValidity ? formatDateDisplay(data.ewayBillValidity) : "";
  const invoiceDateDisp = data.invoiceDate ? formatDateDisplay(data.invoiceDate) : "";

  const gstPayableText = data.gstPayableBy
    ? (data.gstPayableGstin ? `${escapeHtml(data.gstPayableBy)} (${escapeHtml(data.gstPayableGstin)})` : escapeHtml(data.gstPayableBy))
    : "---";

  return `
    <div class="bilty-page lr-page ${copy.tintClass}" data-copy-code="${copy.code}">
      ${isTest ? `
        <div class="lr-test-stamp">
          TEST SAMPLE - NOT FOR DISPATCH
        </div>
      ` : ""}

      <!-- Copy Header Banner -->
      <div class="copy-badge-banner">
        ${copy.title}
      </div>

      <!-- Top Row: CN No (ONCE), LR Title Box, Phones & Contacts -->
      <div class="memo-top-row">
        <div class="challan-box">
          <span class="challan-label">CN NO.</span>
          <span class="challan-value">${cnDisplay}</span>
        </div>

        <div class="memo-title-block">
          <div class="memo-title-border">${escapeHtml(config.lrTitle || DEFAULT_CONFIG.lrTitle)}</div>
          <div class="jurisdiction-sub">${escapeHtml((config.taglines && config.taglines[0]) || DEFAULT_CONFIG.taglines[0])}</div>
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
          ` : ""}
          ${config.website ? `
            <div class="header-extra-line">
              <svg class="header-extra-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
              <span>${escapeHtml(formatDisplayWebsite(config.website))}</span>
            </div>
          ` : ""}
        </div>
      </div>

      <!-- Company Row: Logo, Name & Addresses, and 4-Row Yellow Header Bank Box -->
      <div class="memo-company-row">
        <div class="logo-area">
          <img src="${config.logoPath || 'assets/logo.png'}" alt="Logo" class="sage-logo-img ${isBw ? 'logo-bw' : ''}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
          <div class="logo-placeholder" style="display:none;">
            <strong>BHRIGU</strong>
            <span>KRIPA</span>
          </div>
        </div>

        <div class="company-details-block">
          <h2 class="company-name">${escapeHtml(config.companyName || DEFAULT_CONFIG.companyName)}</h2>
          <div class="company-subtext">Head Office : ${escapeHtml(headOffice)}</div>
          <div class="company-subtext">Branch Office : ${escapeHtml(branchOffice)}</div>
          <div class="company-agency-tag">${escapeHtml((config.taglines && config.taglines[1]) || DEFAULT_CONFIG.taglines[1])}</div>
          <div class="company-service-tag">${escapeHtml((config.taglines && config.taglines[2]) || DEFAULT_CONFIG.taglines[2])} &bull; <strong>GSTIN : ${escapeHtml(config.gstin || DEFAULT_CONFIG.gstin)}</strong></div>
        </div>

        ${formatHeaderBankDetailsHTML(config.bankDetails, config.highlightBankBox)}
      </div>

      <!-- Caution & Risk Row -->
      <div class="lr-caution-row">
        <span class="lr-caution-text">CAUTION: This Consignment will not be detained, diverted or re-routed without Consignee's written permission.</span>
        <span class="lr-risk-text">${escapeHtml(data.insuranceType === "insured" ? "CARRIER'S RISK (INSURED)" : "AT OWNER'S RISK")}</span>
      </div>

      <!-- Date / Delivery Type / GST Payable By Row -->
      <div class="lr-meta-row">
        <div class="lr-meta-item">Date: <strong>${formattedDate || "---"}</strong></div>
        <div class="lr-meta-item">Delivery Type: <strong>${escapeHtml(data.deliveryType || "---")}</strong></div>
        <div class="lr-meta-item">GST Payable By: <strong>${gstPayableText}</strong></div>
      </div>

      <!-- Consignor & Consignee Blocks with GSTIN -->
      <div class="lr-parties-row">
        <div class="lr-party-cell">
          <div class="lr-party-header">CONSIGNOR (SENDER)</div>
          <div class="lr-party-name">${escapeHtml(data.consignor || "---")}</div>
          <div class="lr-party-addr">${escapeHtml(data.consignorAddress || "---")}</div>
          <div class="lr-party-gstin">GSTIN: <strong class="lr-gstin-val">${escapeHtml((data.consignorGstin || "---").toUpperCase())}</strong></div>
        </div>
        <div class="lr-party-cell">
          <div class="lr-party-header">CONSIGNEE (RECEIVER)</div>
          <div class="lr-party-name">${escapeHtml(data.consignee || "---")}</div>
          <div class="lr-party-addr">${escapeHtml(data.consigneeAddress || "---")}</div>
          <div class="lr-party-gstin">GSTIN: <strong class="lr-gstin-val">${escapeHtml((data.consigneeGstin || "---").toUpperCase())}</strong></div>
        </div>
      </div>

      <!-- Route / Vehicle / E-Way Bill / Invoice Row -->
      <div class="lr-transit-grid">
        <div class="lr-transit-cell">
          <span class="label">FROM ➔ TO (ROUTE)</span>
          <span class="value lr-route-val"><span class="lr-highlight-val">${escapeHtml(data.from || "---")}</span> <span class="lr-route-arrow">➔</span> <span class="lr-highlight-val">${escapeHtml(data.to || "---")}</span></span>
        </div>
        <div class="lr-transit-cell">
          <span class="label">VEHICLE / TRUCK NO.</span>
          <span class="value lr-highlight-val lr-vehicle-val">${escapeHtml(data.vehicleNo || data.truckNo || "---")}</span>
        </div>
        <div class="lr-transit-cell">
          <span class="label">E-WAY BILL NO. &amp; VALIDITY</span>
          <span class="value">${data.ewayBillNo ? `${escapeHtml(data.ewayBillNo)} ${ewayValidityDisp ? `(Exp: ${escapeHtml(ewayValidityDisp)})` : ""}` : "---"}</span>
        </div>
        <div class="lr-transit-cell">
          <span class="label">INVOICE NO. &amp; DATE</span>
          <span class="value">${data.invoiceNo ? `${escapeHtml(data.invoiceNo)} ${invoiceDateDisp ? `(${escapeHtml(invoiceDateDisp)})` : ""}` : "---"}</span>
        </div>
      </div>

      <!-- Goods Table -->
      <table class="lr-table">
        <thead>
          <tr>
            <th style="width: 14%;">Packages</th>
            <th>Description of Goods (Said to Contain)</th>
            <th style="width: 15%;">Actual Weight</th>
            <th style="width: 15%;">Gross Weight</th>
            <th style="width: 16%;">Charged Weight</th>
          </tr>
        </thead>
        <tbody>
          <tr class="lr-goods-row">
            <td style="text-align: center; font-weight:700;">
              ${escapeHtml(data.packages || "---")}
              ${data.quantity ? `<div style="font-size:7.8pt; font-weight:700; color:#334155;">Qty: ${escapeHtml(data.quantity)}</div>` : ""}
            </td>
            <td style="font-weight:700;">
              ${escapeHtml(data.descriptionOfGoods || "---")}
              ${data.extraItems && data.extraItems.length > 0 ? `
                <div style="margin-top:2px; font-size:7.8pt; font-weight:600; border-top:0.75px dashed #94a3b8; padding-top:1.5px;">
                  ${data.extraItems.map((it, i) => `<div>${i + 2}. ${escapeHtml(it.desc || '')} ${it.pkgs ? `(${escapeHtml(it.pkgs)})` : ''} ${it.qty ? `Qty: ${escapeHtml(it.qty)}` : ''} ${it.weight ? `Wt: ${escapeHtml(it.weight)} ${escapeHtml(data.weightUnit || "MT")}` : ''} ${it.ratePmt ? `@ ₹${it.ratePmt}/MT` : ''}</div>`).join('')}
                </div>
              ` : ""}
            </td>
            <td style="text-align: center; font-weight:700;">${data.actualWeight ? `${escapeHtml(data.actualWeight)} ${escapeHtml(data.weightUnit || "MT")}` : "---"}</td>
            <td style="text-align: center; font-weight:700;">${data.grossWeight ? `${escapeHtml(data.grossWeight)} ${escapeHtml(data.weightUnit || "MT")}` : "---"}</td>
            <td style="text-align: center; font-weight:700;">${data.chargedWeight ? `${escapeHtml(data.chargedWeight)} ${escapeHtml(data.weightUnit || "MT")}` : "---"}</td>
          </tr>
        </tbody>
      </table>

      <!-- Financials Row -->
      <div class="lr-financials-row">
        <div class="lr-financial-cell">
          <span class="label">GOODS VALUE</span>
          <span class="val">${data.goodsValue ? "₹ " + formatIndianNumber(data.goodsValue) : "---"}</span>
        </div>
        <div class="lr-financial-cell lr-freight-cell">
          <span class="label">FREIGHT AMOUNT</span>
          <span class="val">${data.freightAmount ? "₹ " + formatIndianNumber(data.freightAmount) : "---"}</span>
          ${data.ratePmt ? `<div style="font-size:7.6pt; font-weight:700; color:#1e293b;">Rate: ₹ ${formatIndianNumber(data.ratePmt)} / MT</div>` : ""}
          ${freightWords ? `<div class="lr-freight-words">${escapeHtml(freightWords)}</div>` : ""}
        </div>
        <div class="lr-financial-cell">
          <span class="label">ADVANCE / GUARANTEE</span>
          <span class="val">${data.advance ? "₹ " + formatIndianNumber(data.advance) : "₹ 0"}</span>
          ${parseMoneyAmount(data.guaranteeCharge) > 0 ? `<div style="font-size:7.6pt; font-weight:700; color:#111;">Guarantee: +₹ ${formatIndianNumber(data.guaranteeCharge)}</div>` : ""}
        </div>
        <div class="lr-financial-cell">
          <span class="label">BALANCE FREIGHT</span>
          <span class="val">${(data.balanceFreight !== "" && data.balanceFreight !== undefined) || parseMoneyAmount(data.guaranteeCharge) > 0 ? "₹ " + formatIndianNumber(data.balanceFreight !== "" && data.balanceFreight !== undefined ? data.balanceFreight : calculateMemoBalanceDue(data)) : "---"}</span>
        </div>
        <div class="lr-financial-cell">
          <span class="label">PAYMENT MODE</span>
          <span class="val">${escapeHtml(data.paymentType || "---")}</span>
        </div>
      </div>

      <!-- Transit Insurance & Remarks Row -->
      <div class="lr-notes-row">
        <div class="lr-note-col">
          <strong>Transit Insurance :</strong>
          <span>${insuranceHTML}</span>
        </div>
        <div class="lr-note-col">
          <strong>Remarks &amp; Seal Nos :</strong>
          <span>${escapeHtml(data.remarks || "Goods inspected and loaded in sound condition.")}</span>
        </div>
      </div>

      <!-- Terms & Conditions -->
      ${config.lrPrintTerms === "off" ? "" : `
        <div class="lr-terms-row">
          ${config.lrPrintTerms === "back" ? `
            <strong>Terms &amp; Conditions:</strong> Subject to standard carriage conditions printed on reverse. All disputes subject to Dhanbad jurisdiction.
          ` : `
            <strong>Terms &amp; Conditions:</strong> ${escapeHtml(config.lrTermsText || DEFAULT_CONFIG.lrTermsText).replace(/\n/g, " ")}
          `}
        </div>
      `}

      <!-- Vehicle Owner & Driver Details Block (values if filled, dotted lines if empty) -->
      <div class="lr-driver-owner-block">
        <div class="lr-driver-owner-col">
          <div class="lr-handwriting-line">
            <span class="lr-hw-lbl">Vehicle Owner:</span>
            <span class="lr-hw-val">${ownerNameVal}</span>
          </div>
          <div class="lr-handwriting-line">
            <span class="lr-hw-lbl">Owner Phone:</span>
            <span class="lr-hw-val">${ownerPhoneVal}</span>
          </div>
        </div>
        <div class="lr-driver-owner-col">
          <div class="lr-handwriting-line">
            <span class="lr-hw-lbl">Driver Name:</span>
            <span class="lr-hw-val">${driverNameVal}</span>
          </div>
          <div class="lr-handwriting-line">
            <span class="lr-hw-lbl">Driver Licence:</span>
            <span class="lr-hw-val">${driverLicenseVal}</span>
          </div>
        </div>
      </div>

      <!-- Signatures Row -->
      <div class="lr-signatures-row">
        <div class="lr-sig-box">
          <div class="lr-sig-line"></div>
          <span>Driver's Signature</span>
        </div>
        <div class="lr-sig-box">
          <div class="lr-sig-line"></div>
          <span>Consignor / Booking Clerk</span>
        </div>
        <div class="lr-sig-box" style="text-align:right;">
          <div style="font-size:8.2pt; text-transform:uppercase; margin-bottom:2px; font-weight:800;">FOR ${escapeHtml(config.companyName || "BHRIGU KRIPA TRANSPORT")}</div>
          <div class="lr-sig-line lr-sig-line-signed">
            <img src="${escapeHtml(config.managerSignPath || MANAGER_SIGN_DATA_URI)}" alt="Authorized Signatory" class="lr-manager-sign-img">
          </div>
          <span>Authorized Signatory</span>
        </div>
      </div>

      <div class="hindi-payment-note">नोट : वन विभाग की रशीद देख कर गाड़ी वाले को भुगतान कर देवें।</div>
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
    const docName = currentDocType === "lr"
      ? `LR_CN_${activeLr.cnNo || '1'}.pdf`
      : `Bilty_Challan_${activeBilty.challanNo || '101'}.pdf`;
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
  const lbl = document.getElementById("header-next-label");
  const pill = document.getElementById("header-next-challan");
  const nextSerial = getNextChallanNumber();
  if (currentDocType === "lr") {
    if (lbl) lbl.textContent = "Next CN / Serial:";
    if (pill) pill.textContent = nextSerial;
  } else {
    if (lbl) lbl.textContent = "Next Challan / Serial:";
    if (pill) pill.textContent = nextSerial;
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

  if (isChallanNumberUsed(currentVal, "memo", activeBilty.id)) {
    hint.textContent = `⚠️ Warning: Challan #${currentVal} already exists in records!`;
    hint.style.color = "var(--danger)";
  } else {
    hint.textContent = "Valid Challan Number. No clash detected.";
    hint.style.color = "var(--text-muted)";
  }
}

window.refreshNumbersAfterCloudSync = function () {
  if (typeof activeBilty !== "undefined" && activeBilty && !activeBilty.id && isNumberLocked) {
    const nextNo = getNextChallanNumber();
    if (Number(activeBilty.challanNo) !== Number(nextNo)) {
      activeBilty.challanNo = nextNo;
      const challanEl = document.getElementById("field-challan-no");
      if (challanEl) challanEl.value = nextNo;
      updateChallanWarningHint();
      updateLivePreview();
    }
  }
  if (typeof activeLr !== "undefined" && activeLr && !activeLr.id && isLrNumberLocked) {
    const nextCn = getNextLrNumber();
    if (Number(activeLr.cnNo) !== Number(nextCn)) {
      activeLr.cnNo = nextCn;
      const cnEl = document.getElementById("field-lr-cn-no");
      if (cnEl) cnEl.value = nextCn;
      if (typeof updateLrWarningHint === "function") updateLrWarningHint();
      updateLivePreview();
    }
  }
};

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
  const typeSelect = document.getElementById("manual-skip-type");
  const docType = typeSelect ? typeSelect.value : currentDocType;
  const numInput = document.getElementById("manual-skip-number");
  const reasonInput = document.getElementById("manual-skip-reason");
  const num = parseInt(numInput.value, 10);
  const reason = reasonInput.value.trim() || "Written on physical pad";

  if (isNaN(num) || num <= 0) {
    alert("Please enter a valid number");
    return;
  }

  try {
    markNumberAsUsedManually(num, reason, docType);
    closeModal("modal-mark-manual");
    showToast(`Serial No. ${num} marked as used manually (FM & LR counter updated).`, "success");
    initNewLr();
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

function parseMoneyAmount(val) {
  if (val === null || val === undefined || val === "") return 0;
  const num = parseFloat(String(val).replace(/,/g, "").trim());
  return isNaN(num) ? 0 : num;
}

function calculateMemoBalanceDue(data) {
  const freight = parseMoneyAmount(data && data.freightAmount);
  const guarantee = parseMoneyAmount(data && data.guaranteeCharge);
  const advance = parseMoneyAmount(data && data.advance);
  return Math.max(0, freight + guarantee - advance);
}

function updateMemoBalanceHint() {
  const hint = document.getElementById("memo-balance-hint");
  if (!hint) return;
  const freight = parseMoneyAmount(activeBilty.freightAmount);
  const guarantee = parseMoneyAmount(activeBilty.guaranteeCharge);
  const advance = parseMoneyAmount(activeBilty.advance);
  if (freight > 0 || guarantee > 0 || advance > 0) {
    const due = Math.max(0, freight + guarantee - advance);
    hint.textContent = `Bal Due: ₹ ${formatIndianNumber(due)}${guarantee > 0 ? ' (Freight + Guarantee - Advance)' : ''}`;
  } else {
    hint.textContent = "";
  }
}

function formatIndianNumber(numStr) {
  if (numStr === null || numStr === undefined || numStr === "") return "";
  const clean = String(numStr).replace(/,/g, "").trim();
  if (!clean) return "";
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
