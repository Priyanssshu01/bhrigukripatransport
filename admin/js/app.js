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
  descriptionOfGoods: "",
  actualWeight: "",
  grossWeight: "",
  chargedWeight: "",
  weightUnit: "MT",
  goodsValue: "",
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

  if (editId) {
    loadDocumentForEdit(editId);
  } else if (dupId) {
    loadDocumentForDuplicate(dupId);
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
    descriptionOfGoods: "",
    actualWeight: "",
    grossWeight: "",
    chargedWeight: "",
    weightUnit: "MT",
    goodsValue: "",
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
  currentDocType = type === "lr" ? "lr" : "memo";
  currentViewCopy = "all";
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
  const copyTabsContainer = document.querySelector(".copy-tabs");

  if (currentDocType === "memo") {
    if (tabMemo) tabMemo.classList.add("active");
    if (tabLr) tabLr.classList.remove("active");
    if (memoForm) memoForm.style.display = "flex";
    if (lrForm) lrForm.style.display = "none";
    if (paneTitle) paneTitle.textContent = "🚚 Freight Memo Entry Form";
    if (indicatorText) indicatorText.textContent = "Standard Freight Memo (Challan starts at 101+)";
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
    const startLr = (getConfig().startingLrNo || 1);
    if (indicatorText) indicatorText.textContent = `Official Lorry Receipt / Consignment Note (CN starts at ${startLr}+)`;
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
    initNewBilty();
    activeLr = JSON.parse(JSON.stringify(item));
    activeLr.isTestPage = false;
    isLrNumberLocked = true;
    fillLrFormFromState();
    showToast(`Editing Lorry Receipt CN No. ${activeLr.cnNo || activeLr.challanNo}`, "info");
  } else {
    initNewLr();
    activeBilty = JSON.parse(JSON.stringify(item));
    activeBilty.isTestPage = false;
    isNumberLocked = true;
    fillMemoFormFromState();
    showToast(`Editing Freight Memo Challan No. ${activeBilty.challanNo}`, "info");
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

  if (type === "lr") {
    initNewBilty();
    activeLr = JSON.parse(JSON.stringify(item));
    activeLr.id = null;
    activeLr.cnNo = getNextLrNumber();
    activeLr.challanNo = activeLr.cnNo;
    activeLr.date = new Date().toISOString().slice(0, 10);
    activeLr.isTestPage = false;
    isLrNumberLocked = true;
    fillLrFormFromState();
    showToast(`Duplicated as new LR CN No. ${activeLr.cnNo}`, "info");
  } else {
    initNewLr();
    activeBilty = JSON.parse(JSON.stringify(item));
    activeBilty.id = null;
    activeBilty.challanNo = getNextChallanNumber();
    activeBilty.date = new Date().toISOString().slice(0, 10);
    activeBilty.isTestPage = false;
    isNumberLocked = true;
    fillMemoFormFromState();
    showToast(`Duplicated as new Challan No. ${activeBilty.challanNo}`, "info");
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

  renderGoodsItemsRows();
  updateChallanWarningHint();
}

function renderGoodsItemsRows() {
  const container = document.getElementById("goods-items-container");
  if (!container) return;
  container.innerHTML = "";
  if (!activeBilty.extraItems || !Array.isArray(activeBilty.extraItems)) {
    activeBilty.extraItems = [];
  }
  activeBilty.extraItems.forEach((item, idx) => {
    container.appendChild(createGoodsItemRowElement(item, idx));
  });
}

function createGoodsItemRowElement(item, index) {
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

  function onRowInput() {
    const w = parseFloat(weightIn.value) || 0;
    const r = parseFloat(pmtIn.value) || 0;
    if (w > 0 && r > 0) {
      amountIn.value = Math.round(w * r);
    }
    readMemoStateFromForm();
    updateLivePreview();
  }

  weightIn.addEventListener("input", onRowInput);
  pmtIn.addEventListener("input", onRowInput);
  descIn.addEventListener("input", () => { readMemoStateFromForm(); updateLivePreview(); });
  pkgsIn.addEventListener("input", () => { readMemoStateFromForm(); updateLivePreview(); });
  qtyIn.addEventListener("input", () => { readMemoStateFromForm(); updateLivePreview(); });
  amountIn.addEventListener("input", () => { readMemoStateFromForm(); updateLivePreview(); });

  removeBtn.addEventListener("click", () => {
    row.remove();
    readMemoStateFromForm();
    updateLivePreview();
  });

  return row;
}

function collectGoodsItemsRows() {
  const container = document.getElementById("goods-items-container");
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
  document.getElementById("field-lr-description").value = activeLr.descriptionOfGoods || "";
  document.getElementById("field-lr-actual-weight").value = activeLr.actualWeight || "";
  document.getElementById("field-lr-gross-weight").value = activeLr.grossWeight || "";
  document.getElementById("field-lr-charged-weight").value = activeLr.chargedWeight || "";
  document.getElementById("field-lr-weight-unit").value = activeLr.weightUnit || "MT";
  document.getElementById("field-lr-goods-value").value = activeLr.goodsValue || "";

  document.getElementById("field-lr-freight").value = activeLr.freightAmount || "";
  document.getElementById("field-lr-advance").value = activeLr.advance || "";
  document.getElementById("field-lr-balance").value = activeLr.balanceFreight || "";
  document.getElementById("field-lr-payment-type").value = activeLr.paymentType || "";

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
  activeLr.descriptionOfGoods = document.getElementById("field-lr-description").value.trim();
  activeLr.actualWeight = document.getElementById("field-lr-actual-weight").value.trim();
  activeLr.grossWeight = document.getElementById("field-lr-gross-weight").value.trim();
  activeLr.chargedWeight = document.getElementById("field-lr-charged-weight").value.trim();
  activeLr.weightUnit = document.getElementById("field-lr-weight-unit").value;
  activeLr.goodsValue = document.getElementById("field-lr-goods-value").value.trim();

  activeLr.freightAmount = document.getElementById("field-lr-freight").value.trim();
  activeLr.advance = document.getElementById("field-lr-advance").value.trim();
  activeLr.balanceFreight = document.getElementById("field-lr-balance").value.trim();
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
      const fVal = parseFloat((document.getElementById("field-lr-freight").value || "").replace(/,/g, "")) || 0;
      const aVal = parseFloat((document.getElementById("field-lr-advance").value || "").replace(/,/g, "")) || 0;
      const balEl = document.getElementById("field-lr-balance");
      if (fVal > 0 && balEl) {
        const bal = Math.max(0, fVal - aVal);
        balEl.value = bal ? bal.toString() : "0";
        activeLr.balanceFreight = balEl.value;
      } else if (!fVal && balEl && (document.getElementById("field-lr-freight").value || "") === "") {
        balEl.value = "";
        activeLr.balanceFreight = "";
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
        const newRow = createGoodsItemRowElement({}, container.children.length);
        container.appendChild(newRow);
        const descInput = newRow.querySelector(".item-desc");
        if (descInput) descInput.focus();
        readMemoStateFromForm();
        updateLivePreview();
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
        if (currentDocType === "lr") {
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

  // Check clash if new
  if (!activeBilty.id && isChallanNumberUsed(activeBilty.challanNo, "memo")) {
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
  showToast(`Freight Memo #${saved.challanNo} saved successfully!`, "success");
  checkBackupReminder();

  // Prepare next bilty
  setTimeout(() => {
    initNewBilty();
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

  if (!activeLr.id && isChallanNumberUsed(activeLr.cnNo, "lr")) {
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

  populateAutocompleteDatalists();
  showToast(`Lorry Receipt CN #${saved.cnNo} saved successfully!`, "success");
  checkBackupReminder();

  setTimeout(() => {
    initNewLr();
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
              ${data.packages ? `<span style="margin-left:6px; font-size:9px; color:#111;">(${escapeHtml(data.packages)})</span>` : ''}
              ${data.quantity ? `<span style="margin-left:6px; font-size:9px; color:#111;">Qty: <strong>${escapeHtml(data.quantity)}</strong></span>` : ''}
              ${data.extraItems && data.extraItems.length > 0 ? `
                <div style="margin-top:2px; font-size:8.5px; line-height:1.2; border-top:0.75px dashed #94a3b8; padding-top:2px;">
                  ${data.extraItems.map((it, i) => `<div>${i + 2}. ${escapeHtml(it.desc || '')} ${it.pkgs ? `(${escapeHtml(it.pkgs)})` : ''} ${it.qty ? `Qty: ${escapeHtml(it.qty)}` : ''} ${it.weight ? `Wt: ${escapeHtml(it.weight)} MT` : ''} ${it.ratePmt ? `@ ₹${it.ratePmt}/MT` : ''}</div>`).join('')}
                </div>
              ` : ''}
            </td>
            <td class="col-freight" rowspan="6">
              <div class="freight-cell-wrapper">
                <div class="freight-amount-box">
                  ${data.ratePmt ? `<div style="font-size:8.5px; font-weight:700; color:#111; margin-bottom:1px;">Rate: ₹ ${formatIndianNumber(data.ratePmt)} / MT</div>` : ''}
                  <span class="freight-val">${data.freightAmount ? '₹ ' + formatIndianNumber(data.freightAmount) : ''}</span>
                  ${freightWords ? `<span class="freight-words">${escapeHtml(freightWords)}</span>` : ''}
                  ${data.advance ? `<div style="font-size:8.5px; color:#b91c1c; font-weight:700; margin-top:1px;">Bal Due: ₹ ${formatIndianNumber(Math.max(0, (Number(data.freightAmount) || 0) - (Number(data.advance) || 0)))}</div>` : ''}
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
          <div class="lr-party-gstin">GSTIN: <strong>${escapeHtml(data.consignorGstin || "---")}</strong></div>
        </div>
        <div class="lr-party-cell">
          <div class="lr-party-header">CONSIGNEE (RECEIVER)</div>
          <div class="lr-party-name">${escapeHtml(data.consignee || "---")}</div>
          <div class="lr-party-addr">${escapeHtml(data.consigneeAddress || "---")}</div>
          <div class="lr-party-gstin">GSTIN: <strong>${escapeHtml(data.consigneeGstin || "---")}</strong></div>
        </div>
      </div>

      <!-- Route / Vehicle / E-Way Bill / Invoice Row -->
      <div class="lr-transit-grid">
        <div class="lr-transit-cell">
          <span class="label">FROM ➔ TO (ROUTE)</span>
          <span class="value">${escapeHtml(data.from || "---")} ➔ ${escapeHtml(data.to || "---")}</span>
        </div>
        <div class="lr-transit-cell">
          <span class="label">VEHICLE / TRUCK NO.</span>
          <span class="value">${escapeHtml(data.vehicleNo || data.truckNo || "---")}</span>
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
            <td style="text-align: center; font-weight:700;">${escapeHtml(data.packages || "---")}</td>
            <td style="font-weight:700;">${escapeHtml(data.descriptionOfGoods || "---")}</td>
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
          ${freightWords ? `<div class="lr-freight-words">${escapeHtml(freightWords)}</div>` : ""}
        </div>
        <div class="lr-financial-cell">
          <span class="label">ADVANCE PAID</span>
          <span class="val">${data.advance ? "₹ " + formatIndianNumber(data.advance) : "₹ 0"}</span>
        </div>
        <div class="lr-financial-cell">
          <span class="label">BALANCE FREIGHT</span>
          <span class="val">${data.balanceFreight !== "" && data.balanceFreight !== undefined ? "₹ " + formatIndianNumber(data.balanceFreight) : "---"}</span>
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
          <div style="font-size:7.5pt; text-transform:uppercase; margin-bottom:10px; font-weight:800;">FOR ${escapeHtml(config.companyName || "BHRIGU KRIPA TRANSPORT")}</div>
          <div class="lr-sig-line"></div>
          <span>Authorized Signatory</span>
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
  if (currentDocType === "lr") {
    if (lbl) lbl.textContent = "Next CN No.:";
    if (pill) pill.textContent = getNextLrNumber();
  } else {
    if (lbl) lbl.textContent = "Next Challan:";
    if (pill) pill.textContent = getNextChallanNumber();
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
    const label = docType === "lr" ? "CN No." : "Challan No.";
    showToast(`${label} ${num} marked as used manually.`, "success");
    if (docType === "lr") {
      initNewLr();
    } else {
      initNewBilty();
    }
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
