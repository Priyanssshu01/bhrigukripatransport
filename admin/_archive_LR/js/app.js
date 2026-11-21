/**
 * app.js - Main Application Logic for Bhrigu Kripa Transport
 * Supports Freight Settlement Memo (Challan 101+) and Lorry Receipt (LR / Consignment Note 1+)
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
  partyGstin: "", // Explicitly empty by default (never defaults to company GSTIN)
  goodsItems: [],
  oneTruckLoad: "",
  shortage: "upto 300 / 200 / 100 Kgs. not disputable",
  advance: "",
  guaranteeCharge: "",
  octroiNote: "Octroi will be paid by the consignee",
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
  driverAddress: ""
};

// Active State for Lorry Receipt (LR)
let activeLr = {
  id: null,
  docType: "lr",
  cnNo: 1,
  challanNo: 1,
  date: "",
  deliveryType: "Door Delivery",
  from: "",
  to: "",
  consignor: "",
  consignee: "",
  consignorAddress: "",
  consigneeAddress: "",
  consignorGstin: "",
  consigneeGstin: "",
  gstPayableBy: "Consignee",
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
  paymentType: "TO PAY",
  insuranceType: "not_insured",
  insuranceCompany: "",
  insurancePolicyNo: "",
  insuranceAmount: "",
  insuranceRisk: "All Transit Risks",
  remarks: "",
  driverName: "",
  driverLicense: "",
  driverAddress: "",
  ownerName: "",
  ownerPhone: ""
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
  const duplicateId = urlParams.get("duplicate");

  if (typeParam === "lr") {
    currentDocType = "lr";
  } else {
    currentDocType = "memo";
  }

  if (editId) {
    loadDocumentForEdit(editId);
  } else if (duplicateId) {
    loadDocumentForDuplicate(duplicateId);
  } else {
    initNewBilty();
    initNewLr();
  }

  applyDocTypeUI();
  setupEventListeners();
  populateAutocompleteDatalists();
  updateLivePreview();
  updateChallanPill();
  checkAndDisplayBackupReminder();
}

function initNewBilty() {
  const config = getConfig();
  const nextNo = getNextChallanNumber();
  const today = new Date().toISOString().slice(0, 10);

  activeBilty = {
    id: null,
    docType: "memo",
    challanNo: nextNo,
    date: today,
    from: "",
    to: "",
    consignor: "",
    consignee: "",
    address: "",
    partyGstin: "", // Empty by default
    goodsItems: [],
    oneTruckLoad: "",
    shortage: config.defaultShortage || "upto 300 / 200 / 100 Kgs. not disputable",
    advance: "",
    guaranteeCharge: "",
    octroiNote: "Octroi will be paid by the consignee",
    freightAmount: "",
    actualWeight: "",
    paymentType: config.defaultPaymentType || "TO PAY",
    risk: config.defaultRisk || "OWNER'S RISK",
    truckNo: "",
    ownerName: "",
    ownerAddress: "",
    ownerPhone: "",
    driverName: "",
    driverLicense: "",
    driverAddress: ""
  };

  isNumberLocked = true;
  fillMemoFormFromState();
}

function initNewLr() {
  const nextCn = getNextLrNumber();
  const today = new Date().toISOString().slice(0, 10);

  activeLr = {
    id: null,
    docType: "lr",
    cnNo: nextCn,
    challanNo: nextCn,
    date: today,
    deliveryType: "Door Delivery",
    from: "",
    to: "",
    consignor: "",
    consignee: "",
    consignorAddress: "",
    consigneeAddress: "",
    consignorGstin: "",
    consigneeGstin: "",
    gstPayableBy: "Consignee",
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
    paymentType: "TO PAY",
    insuranceType: "not_insured",
    insuranceCompany: "",
    insurancePolicyNo: "",
    insuranceAmount: "",
    insuranceRisk: "All Transit Risks",
    remarks: "",
    driverName: "",
    driverLicense: "",
    driverAddress: "",
    ownerName: "",
    ownerPhone: ""
  };

  isLrNumberLocked = true;
  fillLrFormFromState();
}

function switchDocType(type) {
  currentDocType = type;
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
    if (memoForm) memoForm.style.display = "block";
    if (lrForm) lrForm.style.display = "none";
    if (paneTitle) paneTitle.textContent = "🚚 Freight Memo Entry Form";
    if (indicatorText) indicatorText.textContent = "Standard Freight Memo (Challan starts at 101+)";
    if (btnSave) btnSave.textContent = "💾 Save Freight Memo";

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
    if (lrForm) lrForm.style.display = "block";
    if (paneTitle) paneTitle.textContent = "📦 Lorry Receipt (LR) Entry Form";
    if (indicatorText) indicatorText.textContent = "Official Lorry Receipt / Consignment Note (CN starts at 1+)";
    if (btnSave) btnSave.textContent = "💾 Save Lorry Receipt";

    if (copyTabsContainer) {
      copyTabsContainer.innerHTML = `
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'all' ? 'active' : ''}" data-copy="all">All 3 Copies</button>
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'consignor' ? 'active' : ''}" data-copy="consignor">1. Consignor Copy (Blue)</button>
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'consignee_office' ? 'active' : ''}" data-copy="consignee_office">2. Transporter / Office (Pink)</button>
        <button type="button" class="copy-tab-btn ${currentViewCopy === 'lorry' ? 'active' : ''}" data-copy="lorry">3. Lorry / Driver (Yellow)</button>
      `;
    }
  }

  // Rebind copy tab click listeners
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
    isLrNumberLocked = true;
    fillLrFormFromState();
    showToast(`Editing Lorry Receipt CN No. ${activeLr.cnNo || activeLr.challanNo}`, "info");
  } else {
    activeBilty = JSON.parse(JSON.stringify(item));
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
    activeLr = JSON.parse(JSON.stringify(item));
    activeLr.id = null;
    activeLr.cnNo = getNextLrNumber();
    activeLr.challanNo = activeLr.cnNo;
    activeLr.date = new Date().toISOString().slice(0, 10);
    isLrNumberLocked = true;
    fillLrFormFromState();
    showToast(`Duplicated as new LR CN No. ${activeLr.cnNo}`, "info");
  } else {
    activeBilty = JSON.parse(JSON.stringify(item));
    activeBilty.id = null;
    activeBilty.challanNo = getNextChallanNumber();
    activeBilty.date = new Date().toISOString().slice(0, 10);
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

  document.getElementById("field-one-truck-load").value = activeBilty.oneTruckLoad || "";
  document.getElementById("field-shortage").value = activeBilty.shortage || "upto 300 / 200 / 100 Kgs. not disputable";
  document.getElementById("field-advance").value = activeBilty.advance || "";
  document.getElementById("field-guarantee-charge").value = activeBilty.guaranteeCharge || "";
  document.getElementById("field-octroi-note").value = activeBilty.octroiNote || "Octroi will be paid by the consignee";
  document.getElementById("field-freight-amount").value = activeBilty.freightAmount || "";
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

  renderGoodsItemsList();
  validateChallanNumberInput();
}

function readMemoStateFromForm() {
  activeBilty.challanNo = parseInt(document.getElementById("field-challan-no").value, 10);
  activeBilty.date = document.getElementById("field-date").value;
  activeBilty.from = document.getElementById("field-from").value.trim();
  activeBilty.to = document.getElementById("field-to").value.trim();
  activeBilty.consignor = document.getElementById("field-consignor").value.trim();
  activeBilty.consignee = document.getElementById("field-consignee").value.trim();
  activeBilty.address = document.getElementById("field-address").value.trim();
  activeBilty.partyGstin = document.getElementById("field-party-gstin").value.trim().toUpperCase();

  activeBilty.oneTruckLoad = document.getElementById("field-one-truck-load").value.trim();
  activeBilty.shortage = document.getElementById("field-shortage").value;
  activeBilty.advance = document.getElementById("field-advance").value.trim();
  activeBilty.guaranteeCharge = document.getElementById("field-guarantee-charge").value.trim();
  activeBilty.octroiNote = document.getElementById("field-octroi-note").value.trim();
  activeBilty.freightAmount = document.getElementById("field-freight-amount").value.trim();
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

function fillLrFormFromState() {
  document.getElementById("field-lr-cn-no").value = activeLr.cnNo || "";
  document.getElementById("field-lr-cn-no").readOnly = isLrNumberLocked;
  document.getElementById("field-lr-date").value = activeLr.date || "";
  document.getElementById("field-lr-delivery-type").value = activeLr.deliveryType || "Door Delivery";
  document.getElementById("field-lr-from").value = activeLr.from || "";
  document.getElementById("field-lr-to").value = activeLr.to || "";

  document.getElementById("field-lr-consignor").value = activeLr.consignor || "";
  document.getElementById("field-lr-consignee").value = activeLr.consignee || "";
  document.getElementById("field-lr-consignor-addr").value = activeLr.consignorAddress || "";
  document.getElementById("field-lr-consignee-addr").value = activeLr.consigneeAddress || "";
  document.getElementById("field-lr-consignor-gstin").value = activeLr.consignorGstin || "";
  document.getElementById("field-lr-consignee-gstin").value = activeLr.consigneeGstin || "";

  document.getElementById("field-lr-gst-payable").value = activeLr.gstPayableBy || "Consignee";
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
  document.getElementById("field-lr-payment-type").value = activeLr.paymentType || "TO PAY";

  document.getElementById("field-lr-insurance-type").value = activeLr.insuranceType || "not_insured";
  document.getElementById("field-lr-insurance-company").value = activeLr.insuranceCompany || "";
  document.getElementById("field-lr-insurance-policy").value = activeLr.insurancePolicyNo || "";
  document.getElementById("field-lr-insurance-amount").value = activeLr.insuranceAmount || "";
  document.getElementById("field-lr-insurance-risk").value = activeLr.insuranceRisk || "All Transit Risks";
  document.getElementById("field-lr-remarks").value = activeLr.remarks || "";

  document.getElementById("field-lr-driver-name").value = activeLr.driverName || "";
  document.getElementById("field-lr-driver-license").value = activeLr.driverLicense || "";
  document.getElementById("field-lr-owner-name").value = activeLr.ownerName || "";
  document.getElementById("field-lr-owner-phone").value = activeLr.ownerPhone || "";

  toggleLrInsuranceFields();
  validateLrNumberInput();
}

function readLrStateFromForm() {
  activeLr.cnNo = parseInt(document.getElementById("field-lr-cn-no").value, 10);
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
  activeLr.insuranceAmount = document.getElementById("field-lr-insurance-amount").value.trim();
  activeLr.insuranceRisk = document.getElementById("field-lr-insurance-risk").value.trim();
  activeLr.remarks = document.getElementById("field-lr-remarks").value.trim();

  activeLr.driverName = document.getElementById("field-lr-driver-name").value.trim();
  activeLr.driverLicense = document.getElementById("field-lr-driver-license").value.trim().toUpperCase();
  activeLr.ownerName = document.getElementById("field-lr-owner-name").value.trim();
  activeLr.ownerPhone = document.getElementById("field-lr-owner-phone").value.trim();
}

function toggleLrInsuranceFields() {
  const type = document.getElementById("field-lr-insurance-type").value;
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

// --- VALIDATIONS ---

function isValidGSTIN(val) {
  if (!val) return true; // optional/empty is allowed
  const re = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i;
  return re.test(val.trim());
}

function isValidVehicleNo(val) {
  if (!val) return true;
  const clean = val.replace(/[\s-]/g, "").toUpperCase();
  const re = /^[A-Z]{2}[0-9]{1,2}[A-Z]{0,3}[0-9]{4}$/;
  return re.test(clean);
}

function isValidEwayBill(val) {
  if (!val) return true;
  const clean = val.replace(/\s/g, "");
  return /^\d{12}$/.test(clean);
}

function validateChallanNumberInput() {
  const input = document.getElementById("field-challan-no");
  const hint = document.getElementById("challan-warning-hint");
  if (!input || !hint) return;

  const val = parseInt(input.value, 10);
  if (isNaN(val) || val <= 0) {
    hint.textContent = "Please enter a valid Challan Number.";
    hint.className = "form-hint error";
    return false;
  }

  const status = checkChallanNumberStatus(val, "memo", activeBilty.id);
  if (status.isUsed) {
    hint.textContent = `⚠️ Warning: ${status.message}`;
    hint.className = "form-hint error";
    return false;
  } else {
    hint.textContent = `Challan No. ${val} is available.`;
    hint.className = "form-hint success";
    return true;
  }
}

function validateLrNumberInput() {
  const input = document.getElementById("field-lr-cn-no");
  const hint = document.getElementById("lr-cn-warning-hint");
  if (!input || !hint) return;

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

// --- EVENT LISTENERS ---

function setupEventListeners() {
  // Document Type Tabs
  const tabMemo = document.getElementById("tab-doc-memo");
  const tabLr = document.getElementById("tab-doc-lr");
  if (tabMemo) tabMemo.addEventListener("click", () => switchDocType("memo"));
  if (tabLr) tabLr.addEventListener("click", () => switchDocType("lr"));

  // Form Inputs: Live Sync to Preview
  const memoInputs = document.querySelectorAll("#bilty-form input, #bilty-form select");
  memoInputs.forEach(elem => {
    elem.addEventListener("input", () => {
      readMemoStateFromForm();
      updateLivePreview();
    });
    elem.addEventListener("change", () => {
      readMemoStateFromForm();
      updateLivePreview();
    });
  });

  const lrInputs = document.querySelectorAll("#lr-form input, #lr-form select");
  lrInputs.forEach(elem => {
    elem.addEventListener("input", () => {
      readLrStateFromForm();
      // Auto-calc balance freight if applicable
      const freightVal = parseFloat(document.getElementById("field-lr-freight").value.replace(/,/g, "")) || 0;
      const advVal = parseFloat(document.getElementById("field-lr-advance").value.replace(/,/g, "")) || 0;
      if (freightVal > 0) {
        const bal = Math.max(0, freightVal - advVal);
        document.getElementById("field-lr-balance").value = bal ? bal.toString() : "0";
        activeLr.balanceFreight = document.getElementById("field-lr-balance").value;
      }
      updateLivePreview();
    });
    elem.addEventListener("change", () => {
      readLrStateFromForm();
      updateLivePreview();
    });
  });

  // Insurance selector toggle
  const lrInsSelect = document.getElementById("field-lr-insurance-type");
  if (lrInsSelect) {
    lrInsSelect.addEventListener("change", () => {
      toggleLrInsuranceFields();
      readLrStateFromForm();
      updateLivePreview();
    });
  }

  // Format currency with Indian commas on blur
  const formatAmountField = (elem) => {
    if (!elem) return;
    elem.addEventListener("blur", () => {
      const raw = elem.value.replace(/[^0-9.]/g, "");
      if (raw && !isNaN(parseFloat(raw))) {
        elem.value = formatIndianNumber(raw);
        if (currentDocType === "memo") readMemoStateFromForm();
        else readLrStateFromForm();
        updateLivePreview();
      }
    });
  };

  formatAmountField(document.getElementById("field-freight-amount"));
  formatAmountField(document.getElementById("field-advance"));
  formatAmountField(document.getElementById("field-guarantee-charge"));
  formatAmountField(document.getElementById("field-lr-freight"));
  formatAmountField(document.getElementById("field-lr-advance"));
  formatAmountField(document.getElementById("field-lr-balance"));
  formatAmountField(document.getElementById("field-lr-goods-value"));

  // Unlock Number buttons
  document.getElementById("btn-unlock-number").addEventListener("click", () => {
    const input = document.getElementById("field-challan-no");
    if (isNumberLocked) {
      if (confirm("Are you sure you want to manually change the Challan Number?\n\nPlease ensure this number matches your physical pad sequence.")) {
        isNumberLocked = false;
        input.readOnly = false;
        input.focus();
        input.select();
        document.getElementById("btn-unlock-number").textContent = "Lock Number";
      }
    } else {
      isNumberLocked = true;
      input.readOnly = true;
      document.getElementById("btn-unlock-number").textContent = "Change Number";
      validateChallanNumberInput();
    }
  });

  const btnUnlockLr = document.getElementById("btn-unlock-lr-number");
  if (btnUnlockLr) {
    btnUnlockLr.addEventListener("click", () => {
      const input = document.getElementById("field-lr-cn-no");
      if (isLrNumberLocked) {
        if (confirm("Are you sure you want to manually change the CN Number?")) {
          isLrNumberLocked = false;
          input.readOnly = false;
          input.focus();
          input.select();
          btnUnlockLr.textContent = "Lock";
        }
      } else {
        isLrNumberLocked = true;
        input.readOnly = true;
        btnUnlockLr.textContent = "Change";
        validateLrNumberInput();
      }
    });
  }

  document.getElementById("field-challan-no").addEventListener("input", validateChallanNumberInput);
  const lrCnInput = document.getElementById("field-lr-cn-no");
  if (lrCnInput) lrCnInput.addEventListener("input", validateLrNumberInput);

  // New Button (Clear Form)
  document.getElementById("btn-reset-form").addEventListener("click", () => {
    if (confirm(`Clear this form and start a new ${currentDocType === "lr" ? "Lorry Receipt" : "Freight Memo"}?`)) {
      if (currentDocType === "lr") {
        initNewLr();
        showToast("New Lorry Receipt initialized.", "info");
      } else {
        initNewBilty();
        showToast("New Freight Memo initialized.", "info");
      }
      updateLivePreview();
      updateChallanPill();
    }
  });

  // Action Buttons
  document.getElementById("btn-save-bilty").addEventListener("click", handleSaveBilty);
  document.getElementById("btn-print-all").addEventListener("click", triggerPrintAllCopies);
  document.getElementById("btn-print-single-modal").addEventListener("click", openPrintSingleModal);
  document.getElementById("btn-print-test-page").addEventListener("click", triggerPrintTestPage);
  document.getElementById("btn-mark-manual-modal").addEventListener("click", openMarkManualModal);

  // Backup Now button in header
  const btnHeaderBackup = document.getElementById("btn-header-backup");
  if (btnHeaderBackup) {
    btnHeaderBackup.addEventListener("click", () => {
      exportFullBackupJSON();
      showToast("Full system backup JSON exported.", "success");
      const banner = document.getElementById("backup-reminder-banner");
      if (banner) banner.style.display = "none";
    });
  }

  // Backup reminder banner buttons
  const btnBannerBackup = document.getElementById("btn-banner-backup");
  if (btnBannerBackup) {
    btnBannerBackup.addEventListener("click", () => {
      exportFullBackupJSON();
      showToast("Backup exported successfully.", "success");
      const banner = document.getElementById("backup-reminder-banner");
      if (banner) banner.style.display = "none";
    });
  }

  const btnDismissReminder = document.getElementById("btn-dismiss-reminder");
  if (btnDismissReminder) {
    btnDismissReminder.addEventListener("click", () => {
      const banner = document.getElementById("backup-reminder-banner");
      if (banner) banner.style.display = "none";
    });
  }

  // Keyboard shortcut Ctrl+P
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
      e.preventDefault();
      triggerPrintAllCopies();
    }
  });

  // Download PDF
  const btnPdf = document.getElementById("btn-download-pdf");
  if (btnPdf) {
    btnPdf.addEventListener("click", () => {
      triggerPrintAllCopies();
    });
  }

  // Autocomplete setup
  setupPartyAutocomplete();
  setupVehicleAutocomplete();
}

function checkAndDisplayBackupReminder() {
  const banner = document.getElementById("backup-reminder-banner");
  if (!banner) return;
  if (shouldShowBackupReminder()) {
    banner.style.display = "flex";
  } else {
    banner.style.display = "none";
  }
}

// --- AUTOCOMPLETE SUGGESTIONS ---

function setupPartyAutocomplete() {
  const setupField = (id, callback) => {
    const elem = document.getElementById(id);
    if (!elem) return;
    elem.addEventListener("change", () => {
      const parties = getSavedParties();
      const val = elem.value.trim().toLowerCase();
      const match = parties.find(p => p.name.toLowerCase() === val);
      if (match) callback(match);
    });
  };

  setupField("field-consignor", (match) => {
    if (!document.getElementById("field-address").value && match.address) {
      document.getElementById("field-address").value = match.address;
    }
    if (!document.getElementById("field-party-gstin").value && match.gstin) {
      document.getElementById("field-party-gstin").value = match.gstin;
    }
    readMemoStateFromForm();
    updateLivePreview();
  });

  setupField("field-lr-consignor", (match) => {
    if (!document.getElementById("field-lr-consignor-addr").value && match.address) {
      document.getElementById("field-lr-consignor-addr").value = match.address;
    }
    if (!document.getElementById("field-lr-consignor-gstin").value && match.gstin) {
      document.getElementById("field-lr-consignor-gstin").value = match.gstin;
    }
    readLrStateFromForm();
    updateLivePreview();
  });

  setupField("field-lr-consignee", (match) => {
    if (!document.getElementById("field-lr-consignee-addr").value && match.address) {
      document.getElementById("field-lr-consignee-addr").value = match.address;
    }
    if (!document.getElementById("field-lr-consignee-gstin").value && match.gstin) {
      document.getElementById("field-lr-consignee-gstin").value = match.gstin;
    }
    readLrStateFromForm();
    updateLivePreview();
  });
}

function setupVehicleAutocomplete() {
  const setupTruck = (id, isLr) => {
    const elem = document.getElementById(id);
    if (!elem) return;
    elem.addEventListener("change", () => {
      const vehicles = getSavedVehicles();
      const val = elem.value.trim().toUpperCase();
      const match = vehicles.find(v => v.truckNo.toUpperCase() === val);
      if (match) {
        if (isLr) {
          if (match.ownerName) document.getElementById("field-lr-owner-name").value = match.ownerName;
          if (match.ownerPhone) document.getElementById("field-lr-owner-phone").value = match.ownerPhone;
          if (match.driverName) document.getElementById("field-lr-driver-name").value = match.driverName;
          if (match.driverLicense) document.getElementById("field-lr-driver-license").value = match.driverLicense;
          readLrStateFromForm();
        } else {
          if (match.ownerName) document.getElementById("field-owner-name").value = match.ownerName;
          if (match.ownerAddress) document.getElementById("field-owner-address").value = match.ownerAddress;
          if (match.ownerPhone) document.getElementById("field-owner-phone").value = match.ownerPhone;
          if (match.driverName) document.getElementById("field-driver-name").value = match.driverName;
          if (match.driverLicense) document.getElementById("field-driver-license").value = match.driverLicense;
          if (match.driverAddress) document.getElementById("field-driver-address").value = match.driverAddress;
          readMemoStateFromForm();
        }
        updateLivePreview();
      }
    });
  };

  setupTruck("field-truck-no", false);
  setupTruck("field-lr-vehicle-no", true);
}

function populateAutocompleteDatalists() {
  const partyList = document.getElementById("party-suggestions");
  const truckList = document.getElementById("truck-suggestions");

  if (partyList) {
    const parties = getSavedParties();
    partyList.innerHTML = parties.map(p => `<option value="${escapeHtml(p.name)}">`).join("");
  }

  if (truckList) {
    const vehicles = getSavedVehicles();
    truckList.innerHTML = vehicles.map(v => `<option value="${escapeHtml(v.truckNo)}">`).join("");
  }
}

function renderGoodsItemsList() {
  const container = document.getElementById("goods-items-container");
  if (!container) return;
  container.innerHTML = "";
}

// --- LIVE PREVIEW RENDERING ---

function updateLivePreview() {
  const container = document.getElementById("preview-sheet-container");
  if (!container) return;

  const config = getConfig();

  if (currentDocType === "memo") {
    const copies = config.copies || DEFAULT_CONFIG.copies;
    let formattedDate = "";
    if (activeBilty.date) {
      const parts = activeBilty.date.split("-");
      if (parts.length === 3) formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
      else formattedDate = activeBilty.date;
    }
    const freightWords = activeBilty.freightAmount ? numberToIndianWords(activeBilty.freightAmount) : "";

    container.innerHTML = copies.map(copy => {
      return generateSingleCopyHTML(copy, activeBilty, formattedDate, freightWords, config);
    }).join("");
  } else {
    const copies = config.copiesLr || DEFAULT_CONFIG.copiesLr;
    let formattedDate = "";
    if (activeLr.date) {
      const parts = activeLr.date.split("-");
      if (parts.length === 3) formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
      else formattedDate = activeLr.date;
    }
    const freightWords = activeLr.freightAmount ? numberToIndianWords(activeLr.freightAmount) : "";

    container.innerHTML = copies.map(copy => {
      return generateSingleCopyLrHTML(copy, activeLr, formattedDate, freightWords, config);
    }).join("");
  }

  updatePreviewDisplayMode();
}

function updatePreviewDisplayMode() {
  const pages = document.querySelectorAll("#preview-sheet-container .bilty-page");
  pages.forEach(page => {
    const code = page.getAttribute("data-copy-code");
    if (currentViewCopy === "all" || currentViewCopy === code) {
      page.style.display = "flex";
      page.classList.remove("hide-in-print");
    } else {
      page.style.display = "none";
      page.classList.add("hide-in-print");
    }
  });
}

// --- HTML GENERATORS ---

/**
 * Generates 1 exact page of Freight Settlement Memo (Pink, Yellow, or Blue)
 */
function generateSingleCopyHTML(copy, data, formattedDate, freightWords, config) {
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

  // Fixed phone numbers: 9576195216, 9572832737, 9128195216
  const phoneList = ["9576195216", "9572832737", "9128195216"];
  const isBw = config.logoPrintMode === "bw";

  return `
    <div class="bilty-page ${copy.tintClass}" data-copy-code="${copy.code}">
      ${(data.isTestPage || data.challanNo === 'TEST') ? `
        <div style="position:absolute; top:28px; right:12px; border:2px dashed #b91c1c; color:#b91c1c; font-family:Arial, sans-serif; font-size:11px; font-weight:900; padding:2px 8px; border-radius:3px; letter-spacing:1.5px; background:rgba(255,255,255,0.9); z-index:10;">
          TEST SAMPLE &bull; NOT FOR DISPATCH
        </div>
      ` : ''}
      <!-- Copy Header Banner: Each printed page shows ONLY its own copy label -->
      <div class="copy-badge-banner">
        ${copy.title}
      </div>

      <!-- Top Row: Challan No, Memo Box, Phones & Contact -->
      <div class="memo-top-row">
        <div class="challan-box">
          <span class="challan-label">CHALLAN NO.</span>
          <span class="challan-value">${data.challanNo || '---'}</span>
        </div>

        <div class="memo-title-block">
          <div class="memo-title-border">${escapeHtml(config.memoTitle)}</div>
          <div class="jurisdiction-sub">${escapeHtml(config.taglines[0] || 'All Subject to Dhanbad Jurisdiction')}</div>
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

      <!-- Company Row: Color Logo, Big Name, Addresses, GSTIN -->
      <div class="memo-company-row">
        <div class="logo-area">
          <img src="${config.logoPath}" alt="Logo" class="sage-logo-img ${isBw ? 'logo-bw' : ''}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
          <div class="logo-placeholder" style="display:none;">
            <strong>BHRIGU</strong>
            <span>KRIPA</span>
          </div>
        </div>

        <div class="company-details-block">
          <h2 class="company-name">${escapeHtml(config.companyName)}</h2>
          <div class="company-subtext">Head Office : ${escapeHtml(config.headOffice)}</div>
          <div class="company-subtext">Branch Office : ${escapeHtml(config.branchOffice)}</div>
          <div class="company-agency-tag">${escapeHtml(config.taglines[1] || 'TRANSPORT CONTRACTOR & COMMISSION AGENT')}</div>
          <div class="company-service-tag">${escapeHtml(config.taglines[2] || 'ALL INDIA SERVICE AVAILABLE')}</div>
        </div>
      </div>

      <!-- Route row: FROM & TO & GSTIN -->
      <div class="route-row">
        <div class="route-box-container">
          <span class="route-label">FROM :</span>
          <div class="route-box">${escapeHtml(data.from || '')}</div>
        </div>

        <div class="memo-gstin-center">
          GSTIN : ${escapeHtml(config.gstin)}
        </div>

        <div class="route-box-container" style="justify-content:flex-end;">
          <span class="route-label">TO :</span>
          <div class="route-box">${escapeHtml(data.to || '')}</div>
        </div>
      </div>

      <!-- Parties details lines: Full dotted underlines for handwriting -->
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

      <!-- The Main Bilty Table -->
      <table class="bilty-table">
        <thead>
          <tr>
            <th class="col-sl">SL. NO.</th>
            <th class="col-desc">DESCRIPTION OF GOODS</th>
            <th class="col-freight">FREIGHT</th>
            <th class="col-vertical-risk"></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="col-sl text-center" style="vertical-align: top;">
              <div style="line-height: 1.8;">
                <div>1.</div>
                <div>2.</div>
                <div>3.</div>
                <div>4.</div>
                <div>5.</div>
                <div>6.</div>
              </div>
            </td>
            <td class="col-desc" style="padding: 0;">
              <table class="desc-inner-table">
                <tr>
                  <td class="desc-label">One Truck Load :</td>
                  <td class="desc-value">${escapeHtml(data.oneTruckLoad || '')}</td>
                </tr>
                <tr>
                  <td class="desc-label">Party GSTIN :</td>
                  <td class="desc-value" style="font-family: Arial, sans-serif; font-weight: bold;">${escapeHtml(data.partyGstin || '')}</td>
                </tr>
                <tr>
                  <td class="desc-label">Shortage :</td>
                  <td class="desc-value">${escapeHtml(data.shortage || '')}</td>
                </tr>
                <tr>
                  <td class="desc-label">Advance :</td>
                  <td class="desc-value">${data.advance ? '₹ ' + formatIndianNumber(data.advance) : ''}</td>
                </tr>
                <tr>
                  <td class="desc-label">Guarantee Charge :</td>
                  <td class="desc-value">${data.guaranteeCharge ? '₹ ' + formatIndianNumber(data.guaranteeCharge) : ''}</td>
                </tr>
                <tr>
                  <td colspan="2" class="desc-value" style="font-style: italic;">${escapeHtml(data.octroiNote || 'Octroi will be paid by the consignee')}</td>
                </tr>
              </table>
            </td>
            <td class="col-freight">
              <div class="freight-cell-wrapper">
                <div class="freight-amount-box">
                  <span class="freight-val">${data.freightAmount ? '₹' + formatIndianNumber(data.freightAmount) : ''}</span>
                  ${freightWords ? `<span class="freight-words">${escapeHtml(freightWords)}</span>` : ''}
                </div>
                <div class="actual-weight-box">
                  <span class="actual-weight-label">Actual Weight :</span>
                  <span class="actual-weight-val">${escapeHtml(data.actualWeight || '')}</span>
                </div>
              </div>
            </td>
            <td class="col-vertical-risk">
              <div class="vertical-risk-text">
                ${escapeHtml(data.paymentType || 'TO PAY')} &bull; ${escapeHtml(data.risk || "OWNER'S RISK")}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Note Section: Full 3 terms printed without truncation -->
      <div class="memo-note-section">
        <span class="note-label">Note :</span>
        <ol class="note-list">
          <li>1. We shall not be responsible for the intimation regarding non delivery of materials after 30 days.</li>
          <li>2. Company or Lorry Driver and Owner is not responsible for leakage, breakage and damage of goods.</li>
          <li>3. During after challan is signed till the delivery of goods in satisfactory condition the total risk, what ever will be on truck owner and his driver after challan is signed by any of them.</li>
        </ol>
      </div>

      <!-- Signatures Row: Driver, Consignor, Manager -->
      <div class="signatures-row">
        <div class="sign-box" style="text-align: left;">
          <span class="sign-title">Driver's Signature</span>
        </div>
        <div class="sign-box">
          <span class="sign-title">Signature of Consignor</span>
        </div>
        <div class="sign-box" style="text-align: right;">
          <span class="sign-title" style="border:none;">Manager</span>
        </div>
      </div>

      <!-- Truck & Driver Bottom Details Section with Truck Illustration -->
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
          <img src="${config.truckPath}" alt="Truck" class="truck-img" onerror="this.style.display='none';">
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

      <!-- Highlighted Bank Details Box at Bottom (Safe Margin) -->
      <div class="bank-highlight-box">
        ${escapeHtml(config.bankDetails)}
      </div>
    </div>
  `;
}

/**
 * Formats bank details into a compact highlighted card for header display
 */
function formatHeaderBankDetailsHTML(bankDetailsStr) {
  if (!bankDetailsStr) return '';
  const clean = bankDetailsStr.replace(/^BANK\s+DETAILS\s*:\s*/i, '').trim();
  const parts = clean.split(/\s*\|\s*/).map(p => p.trim()).filter(Boolean);
  
  let linesHTML = '';
  if (parts.length >= 2) {
    linesHTML = parts.map(part => {
      const idx = part.indexOf(':');
      if (idx > 0) {
        const lbl = part.substring(0, idx).trim();
        const val = part.substring(idx + 1).trim();
        return `<div class="header-bank-line"><span class="h-bank-lbl">${escapeHtml(lbl)}:</span><span class="h-bank-val">${escapeHtml(val)}</span></div>`;
      }
      return `<div class="header-bank-line"><span class="h-bank-val" style="width:100%; text-align:center;">${escapeHtml(part)}</span></div>`;
    }).join('');
  } else {
    linesHTML = `<div class="header-bank-line"><span class="h-bank-val" style="width:100%; text-align:center;">${escapeHtml(clean)}</span></div>`;
  }

  return `
    <div class="header-bank-box">
      <div class="header-bank-title">BANK DETAILS</div>
      <div class="header-bank-body">
        ${linesHTML}
      </div>
    </div>
  `;
}

/**
 * Generates 1 exact page of Lorry Receipt (Consignor, Consignee/Office, or Lorry Copy)
 */
function generateSingleCopyLrHTML(copy, data, formattedDate, freightWords, config) {
  const phoneList = ["9576195216", "9572832737", "9128195216"];
  const isBw = config.logoPrintMode === "bw";
  const isTest = (data.isTestPage === true || data.isTestPage === 'true' || data.cnNo === 'TEST' || data.challanNo === 'TEST');

  // Format owner / driver handwriting fields (show values if present, or dotted blank lines if empty)
  const ownerNameVal = data.ownerName ? escapeHtml(data.ownerName) : '&nbsp;';
  const ownerPhoneVal = data.ownerPhone ? escapeHtml(data.ownerPhone) : '&nbsp;';
  const driverNameVal = data.driverName ? escapeHtml(data.driverName) : '&nbsp;';
  const driverLicenseVal = data.driverLicense ? escapeHtml(data.driverLicense) : '&nbsp;';

  return `
    <div class="bilty-page lr-page ${copy.tintClass}" data-copy-code="${copy.code}">
      ${isTest ? `
        <div class="lr-test-stamp">
          TEST SAMPLE &bull; NOT FOR DISPATCH
        </div>
      ` : ''}

      <!-- Copy Header Banner: Each page shows ONLY its own copy label -->
      <div class="copy-badge-banner">
        ${copy.title}
      </div>

      <!-- Top Row: CN No (LARGE, ONLY ONCE), LR Title Box, Phones & Contacts -->
      <div class="memo-top-row">
        <div class="challan-box">
          <span class="challan-label">CN NO.</span>
          <span class="challan-value">${data.cnNo || data.challanNo || '---'}</span>
        </div>

        <div class="memo-title-block">
          <div class="memo-title-border">${escapeHtml(config.lrTitle || 'CONSIGNMENT NOTE / LORRY RECEIPT')}</div>
          <div class="jurisdiction-sub">${escapeHtml(config.taglines[0] || 'All Subject to Dhanbad Jurisdiction')}</div>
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

      <!-- Company Row: Color Logo, Company Name, Offices, GSTIN, and Bank Details in empty space below website -->
      <div class="memo-company-row">
        <div class="logo-area">
          <img src="${config.logoPath}" alt="Logo" class="sage-logo-img ${isBw ? 'logo-bw' : ''}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
          <div class="logo-placeholder" style="display:none;">
            <strong>BHRIGU</strong>
            <span>KRIPA</span>
          </div>
        </div>

        <div class="company-details-block">
          <h2 class="company-name">${escapeHtml(config.companyName)}</h2>
          <div class="company-subtext">Head Office : ${escapeHtml(config.headOffice)}</div>
          <div class="company-subtext">Branch Office : ${escapeHtml(config.branchOffice)}</div>
          <div class="company-agency-tag">${escapeHtml(config.taglines[1] || 'TRANSPORT CONTRACTOR & COMMISSION AGENT')}</div>
          <div class="company-service-tag">${escapeHtml(config.taglines[2] || 'ALL INDIA SERVICE AVAILABLE')} &bull; <strong>GSTIN : ${escapeHtml(config.gstin)}</strong></div>
        </div>

        ${formatHeaderBankDetailsHTML(config.bankDetails)}
      </div>

      <!-- Block 1: Caution & At Owner's Risk Bar -->
      <div class="lr-caution-row">
        <span class="lr-caution-text">CAUTION: This Consignment will not be detained, diverted or re-routed without Consignee's written permission.</span>
        <span class="lr-risk-text">${escapeHtml(data.insuranceType === 'insured' ? "CARRIER'S RISK (INSURED)" : "AT OWNER'S RISK")}</span>
      </div>

      <!-- Block 2: Date, Delivery Type & GST Payable By in a single row (No duplicate CN NO) -->
      <div class="lr-meta-row">
        <div class="lr-meta-item">Date: <strong>${formattedDate || '---'}</strong></div>
        <div class="lr-meta-item">Delivery Type: <strong>${escapeHtml(data.deliveryType || 'Door Delivery')}</strong></div>
        <div class="lr-meta-item">GST Payable By: <strong>${escapeHtml(data.gstPayableBy || 'Consignee')}</strong></div>
      </div>

      <!-- Block 3: Consignor and Consignee Side-by-Side with GSTIN -->
      <div class="lr-parties-row">
        <div class="lr-party-cell">
          <div class="lr-party-header">CONSIGNOR (SENDER)</div>
          <div class="lr-party-name">${escapeHtml(data.consignor || '---')}</div>
          <div class="lr-party-addr">${escapeHtml(data.consignorAddress || '---')}</div>
          <div class="lr-party-gstin">GSTIN: <strong>${escapeHtml(data.consignorGstin || '---')}</strong></div>
        </div>
        <div class="lr-party-cell">
          <div class="lr-party-header">CONSIGNEE (RECEIVER)</div>
          <div class="lr-party-name">${escapeHtml(data.consignee || '---')}</div>
          <div class="lr-party-addr">${escapeHtml(data.consigneeAddress || '---')}</div>
          <div class="lr-party-gstin">GSTIN: <strong>${escapeHtml(data.consigneeGstin || '---')}</strong></div>
        </div>
      </div>

      <!-- Block 4: Route & Transit (Vehicle, E-Way Bill, Invoice) -->
      <div class="lr-transit-grid">
        <div class="lr-transit-cell">
          <span class="label">FROM ➔ TO (ROUTE)</span>
          <span class="value">${escapeHtml(data.from || '---')} ➔ ${escapeHtml(data.to || '---')}</span>
        </div>
        <div class="lr-transit-cell">
          <span class="label">VEHICLE / TRUCK NO.</span>
          <span class="value">${escapeHtml(data.vehicleNo || data.truckNo || '---')}</span>
        </div>
        <div class="lr-transit-cell">
          <span class="label">E-WAY BILL NO. &amp; VALIDITY</span>
          <span class="value">${data.ewayBillNo ? `${escapeHtml(data.ewayBillNo)} ${data.ewayBillValidity ? `(Exp: ${escapeHtml(data.ewayBillValidity)})` : ''}` : '---'}</span>
        </div>
        <div class="lr-transit-cell">
          <span class="label">INVOICE NO. &amp; DATE</span>
          <span class="value">${data.invoiceNo ? `${escapeHtml(data.invoiceNo)} ${data.invoiceDate ? `(${escapeHtml(data.invoiceDate)})` : ''}` : '---'}</span>
        </div>
      </div>

      <!-- Block 5: Goods Table -->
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
            <td style="text-align: center; font-weight:700;">${escapeHtml(data.packages || 'LOOSE')}</td>
            <td style="font-weight:700;">${escapeHtml(data.descriptionOfGoods || '---')}</td>
            <td style="text-align: center; font-weight:700;">${data.actualWeight ? `${escapeHtml(data.actualWeight)} ${data.weightUnit || 'MT'}` : '---'}</td>
            <td style="text-align: center; font-weight:700;">${data.grossWeight ? `${escapeHtml(data.grossWeight)} ${data.weightUnit || 'MT'}` : '---'}</td>
            <td style="text-align: center; font-weight:700;">${data.chargedWeight ? `${escapeHtml(data.chargedWeight)} ${data.weightUnit || 'MT'}` : '---'}</td>
          </tr>
        </tbody>
      </table>

      <!-- Block 6: Financials (5 Columns - No Duplicate GST Box, Amount in Words in Black) -->
      <div class="lr-financials-row">
        <div class="lr-financial-cell">
          <span class="label">GOODS VALUE</span>
          <span class="val">${data.goodsValue ? '₹ ' + formatIndianNumber(data.goodsValue) : '---'}</span>
        </div>
        <div class="lr-financial-cell lr-freight-cell">
          <span class="label">FREIGHT AMOUNT</span>
          <span class="val">${data.freightAmount ? '₹ ' + formatIndianNumber(data.freightAmount) : '---'}</span>
          ${freightWords ? `
            <div class="lr-freight-words">${escapeHtml(freightWords)}</div>
          ` : ''}
        </div>
        <div class="lr-financial-cell">
          <span class="label">ADVANCE PAID</span>
          <span class="val">${data.advance ? '₹ ' + formatIndianNumber(data.advance) : '₹ 0'}</span>
        </div>
        <div class="lr-financial-cell">
          <span class="label">BALANCE FREIGHT</span>
          <span class="val">${data.balanceFreight ? '₹ ' + formatIndianNumber(data.balanceFreight) : '---'}</span>
        </div>
        <div class="lr-financial-cell">
          <span class="label">PAYMENT MODE</span>
          <span class="val">${escapeHtml(data.paymentType || 'TO PAY')}</span>
        </div>
      </div>

      <!-- Block 7: Insurance & Remarks -->
      <div class="lr-notes-row">
        <div class="lr-note-col">
          <strong>Transit Insurance :</strong>
          <span>${data.insuranceType === 'insured' ? `Insured with ${escapeHtml(data.insuranceCompany || '')} (Policy: ${escapeHtml(data.insurancePolicyNo || '')}, Amount: ₹${formatIndianNumber(data.insuranceAmount || 0)})` : "Not Insured &bull; Consignment carried at Owner's / Consignor's Risk"}</span>
        </div>
        <div class="lr-note-col">
          <strong>Remarks &amp; Seal Nos :</strong>
          <span>${escapeHtml(data.remarks || 'Goods inspected and loaded in sound condition.')}</span>
        </div>
      </div>

      <!-- Block 8: Terms & Conditions (Minimum 7pt) -->
      ${config.lrPrintTerms === 'off' ? '' : `
        <div class="lr-terms-row">
          ${config.lrPrintTerms === 'back' ? `
            <strong>Terms &amp; Conditions:</strong> Subject to standard carriage conditions printed on the reverse. All disputes Dhanbad jurisdiction.
          ` : `
            <strong>Terms &amp; Conditions:</strong> ${escapeHtml(config.lrTermsText || "1. Consignment booked strictly at Owner's / Carrier's Risk unless expressly insured. 2. Carrier not responsible for leakage, breakage or force majeure. 3. Goods to be claimed within 15 days of arrival. 4. Disputes subject to Dhanbad jurisdiction only.")}
          `}
        </div>
      `}

      <!-- Block 9: Driver & Vehicle Owner Details (Filled or Dotted Lines) -->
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

      <!-- Block 10: Signatures (Taller ~18mm) -->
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
          <div style="font-size:7.5pt; text-transform:uppercase; margin-bottom:12px; font-weight:800;">For Bhrigu Kripa Transport</div>
          <div class="lr-sig-line"></div>
          <span>Authorized Signatory</span>
        </div>
      </div>
    </div>
  `;
}

// --- ACTIONS & PRINTING ---

function handleSaveBilty() {
  const config = getConfig();

  if (currentDocType === "memo") {
    readMemoStateFromForm();

    if (!activeBilty.challanNo || isNaN(activeBilty.challanNo)) {
      showToast("Please enter a valid Challan Number.", "error");
      return;
    }
    if (!activeBilty.date) {
      showToast("Please select a date.", "error");
      return;
    }
    if (!activeBilty.from || !activeBilty.to) {
      showToast("Please specify both FROM and TO locations.", "error");
      return;
    }

    if (activeBilty.partyGstin && !isValidGSTIN(activeBilty.partyGstin)) {
      if (!confirm(`Party GSTIN "${activeBilty.partyGstin}" does not match standard 15-character format.\n\nSave anyway?`)) {
        return;
      }
    }

    try {
      saveBilty(activeBilty);
      showToast(`Freight Memo Challan No. ${activeBilty.challanNo} saved successfully!`, "success");
      isNumberLocked = true;
      populateAutocompleteDatalists();
      updateChallanPill();

      // Automatically advance to next Memo
      initNewBilty();
      updateLivePreview();
      updateChallanPill();
      checkAndDisplayBackupReminder();
    } catch (e) {
      showToast(e.message, "error");
      alert(e.message);
    }
  } else {
    readLrStateFromForm();

    if (!activeLr.cnNo || isNaN(activeLr.cnNo)) {
      showToast("Please enter a valid CN Number.", "error");
      return;
    }
    if (!activeLr.date) {
      showToast("Please select a date.", "error");
      return;
    }
    if (!activeLr.from || !activeLr.to) {
      showToast("Please specify both FROM and TO locations.", "error");
      return;
    }
    if (!activeLr.consignor || !activeLr.consignee) {
      showToast("Please enter Consignor and Consignee names.", "error");
      return;
    }

    if (activeLr.consignorGstin && !isValidGSTIN(activeLr.consignorGstin)) {
      if (!confirm(`Consignor GSTIN "${activeLr.consignorGstin}" is invalid. Save anyway?`)) return;
    }
    if (activeLr.consigneeGstin && !isValidGSTIN(activeLr.consigneeGstin)) {
      if (!confirm(`Consignee GSTIN "${activeLr.consigneeGstin}" is invalid. Save anyway?`)) return;
    }
    if (activeLr.ewayBillNo && !isValidEwayBill(activeLr.ewayBillNo)) {
      if (!confirm(`E-Way Bill No "${activeLr.ewayBillNo}" is not 12 digits. Save anyway?`)) return;
    }

    try {
      saveBilty(activeLr);
      showToast(`Lorry Receipt CN No. ${activeLr.cnNo} saved successfully!`, "success");
      isLrNumberLocked = true;
      populateAutocompleteDatalists();
      updateChallanPill();

      // Automatically advance to next LR
      initNewLr();
      updateLivePreview();
      updateChallanPill();
      checkAndDisplayBackupReminder();
    } catch (e) {
      showToast(e.message, "error");
      alert(e.message);
    }
  }
}

function triggerPrintAllCopies() {
  if (currentDocType === "memo") {
    readMemoStateFromForm();
  } else {
    readLrStateFromForm();
  }

  // Ensure all 3 copies are visible for print
  currentViewCopy = "all";
  updateLivePreview();

  const previewTabs = document.querySelectorAll(".copy-tabs .copy-tab-btn");
  previewTabs.forEach(b => {
    if (b.getAttribute("data-copy") === "all") b.classList.add("active");
    else b.classList.remove("active");
  });

  window.print();
}

function openPrintSingleModal() {
  const modal = document.getElementById("modal-print-single");
  if (!modal) return;

  const modalBody = modal.querySelector(".modal-body");
  if (currentDocType === "memo") {
    modalBody.innerHTML = `
      <p style="margin-bottom: 14px; color:var(--text-muted);">Choose which individual copy of this Freight Memo you want to print on A4 landscape:</p>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('transporter')">
          <span style="display:inline-block; width:16px; height:16px; background:#fff1f2; border:1px solid #f472b6; border-radius:3px; margin-right:8px;"></span>
          <strong>1. TRANSPORTER / OFFICE COPY (Pink)</strong>
        </button>
        <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('driver')">
          <span style="display:inline-block; width:16px; height:16px; background:#fefce8; border:1px solid #facc15; border-radius:3px; margin-right:8px;"></span>
          <strong>2. DRIVER / VEHICLE COPY (Yellow)</strong>
        </button>
        <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('consignor')">
          <span style="display:inline-block; width:16px; height:16px; background:#f0f9ff; border:1px solid #38bdf8; border-radius:3px; margin-right:8px;"></span>
          <strong>3. CONSIGNOR COPY (Blue)</strong>
        </button>
      </div>
    `;
  } else {
    modalBody.innerHTML = `
      <p style="margin-bottom: 14px; color:var(--text-muted);">Choose which individual copy of this Lorry Receipt you want to print on A4 landscape:</p>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('consignor')">
          <span style="display:inline-block; width:16px; height:16px; background:#f0f9ff; border:1px solid #38bdf8; border-radius:3px; margin-right:8px;"></span>
          <strong>1. CONSIGNOR COPY (Blue)</strong>
        </button>
        <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('consignee_office')">
          <span style="display:inline-block; width:16px; height:16px; background:#fff1f2; border:1px solid #f472b6; border-radius:3px; margin-right:8px;"></span>
          <strong>2. TRANSPORTER / OFFICE COPY (Pink)</strong>
        </button>
        <button type="button" class="btn btn-secondary" style="justify-content:flex-start; padding:12px;" onclick="triggerPrintSingleCopy('lorry')">
          <span style="display:inline-block; width:16px; height:16px; background:#fefce8; border:1px solid #facc15; border-radius:3px; margin-right:8px;"></span>
          <strong>3. LORRY / DRIVER COPY (Yellow)</strong>
        </button>
      </div>
    `;
  }
  modal.classList.add("active");
}

function triggerPrintSingleCopy(selectedCode) {
  closeModal("modal-print-single");
  currentViewCopy = selectedCode;
  updateLivePreview();

  const previewTabs = document.querySelectorAll(".copy-tabs .copy-tab-btn");
  previewTabs.forEach(b => {
    if (b.getAttribute("data-copy") === selectedCode) b.classList.add("active");
    else b.classList.remove("active");
  });

  window.print();
}

/**
 * Prints 1 dummy test page marked "TEST SAMPLE" without advancing counters or saving to history
 */
function triggerPrintTestPage() {
  const config = getConfig();

  if (currentDocType === "memo") {
    const dummyMemo = {
      ...activeBilty,
      challanNo: "TEST",
      date: new Date().toISOString().slice(0, 10),
      from: activeBilty.from || "Govindpur, Dhanbad",
      to: activeBilty.to || "Kolkata, WB",
      consignor: activeBilty.consignor || "Sample Consignor Firm Ltd",
      consignee: activeBilty.consignee || "Sample Consignee Traders",
      address: activeBilty.address || "NH-2 GT Road, Dhanbad",
      partyGstin: activeBilty.partyGstin || "",
      oneTruckLoad: activeBilty.oneTruckLoad || "Sample Cargo Goods",
      shortage: activeBilty.shortage || "upto 300 / 200 / 100 Kgs. not disputable",
      advance: activeBilty.advance || "5000",
      guaranteeCharge: activeBilty.guaranteeCharge || "300",
      freightAmount: activeBilty.freightAmount || "35000",
      actualWeight: activeBilty.actualWeight || "22.500 MT",
      paymentType: activeBilty.paymentType || "TO PAY",
      risk: activeBilty.risk || "OWNER'S RISK",
      truckNo: activeBilty.truckNo || "JH10TEST1234",
      driverName: activeBilty.driverName || "Test Driver",
      isTestPage: true
    };

    const container = document.getElementById("preview-sheet-container");
    const formattedDate = new Date().toLocaleDateString("en-GB");
    const freightWords = dummyMemo.freightAmount ? numberToIndianWords(dummyMemo.freightAmount) : "";
    const copy = config.copies ? config.copies[0] : DEFAULT_CONFIG.copies[0];

    container.innerHTML = generateSingleCopyHTML(copy, dummyMemo, formattedDate, freightWords, config);
    window.print();
    setTimeout(() => updateLivePreview(), 800);
  } else {
    const dummyLr = {
      ...activeLr,
      cnNo: "TEST",
      challanNo: "TEST",
      date: new Date().toISOString().slice(0, 10),
      deliveryType: activeLr.deliveryType || "Door Delivery",
      from: activeLr.from || "Govindpur, Dhanbad",
      to: activeLr.to || "Ranchi, Jharkhand",
      consignor: activeLr.consignor || "Sample Steel & Power Ltd",
      consignee: activeLr.consignee || "Sample Infra Projects Ltd",
      consignorAddress: activeLr.consignorAddress || "Industrial Area, Dhanbad",
      consigneeAddress: activeLr.consigneeAddress || "Namkum Industrial Zone, Ranchi",
      consignorGstin: activeLr.consignorGstin || "",
      consigneeGstin: activeLr.consigneeGstin || "",
      gstPayableBy: "Consignee",
      vehicleNo: activeLr.vehicleNo || "JH10TEST5678",
      ewayBillNo: activeLr.ewayBillNo || "101234567890",
      invoiceNo: activeLr.invoiceNo || "INV-TEST-001",
      packages: activeLr.packages || "400 Bags",
      descriptionOfGoods: activeLr.descriptionOfGoods || "TMT Rebars (Sample)",
      actualWeight: activeLr.actualWeight || "20.000",
      grossWeight: activeLr.grossWeight || "30.500",
      chargedWeight: activeLr.chargedWeight || "20.000",
      weightUnit: "MT",
      goodsValue: activeLr.goodsValue || "12,00,000",
      freightAmount: activeLr.freightAmount || "28000",
      advance: activeLr.advance || "5000",
      balanceFreight: activeLr.balanceFreight || "23000",
      paymentType: "TO PAY",
      insuranceType: "not_insured",
      isTestPage: true
    };

    const container = document.getElementById("preview-sheet-container");
    const formattedDate = new Date().toLocaleDateString("en-GB");
    const freightWords = dummyLr.freightAmount ? numberToIndianWords(dummyLr.freightAmount) : "";
    const copy = config.copiesLr ? config.copiesLr[0] : DEFAULT_CONFIG.copiesLr[0];

    container.innerHTML = generateSingleCopyLrHTML(copy, dummyLr, formattedDate, freightWords, config);
    window.print();
    setTimeout(() => updateLivePreview(), 800);
  }
}

function openMarkManualModal() {
  const modal = document.getElementById("modal-mark-manual");
  const typeSelect = document.getElementById("manual-skip-type");
  if (typeSelect) typeSelect.value = currentDocType;

  const numInput = document.getElementById("manual-skip-number");
  if (numInput) {
    numInput.value = currentDocType === "lr" ? getNextLrNumber() : getNextChallanNumber();
  }
  if (modal) modal.classList.add("active");
}

function handleMarkNumberUsedManually() {
  const typeSelect = document.getElementById("manual-skip-type");
  const docType = typeSelect ? typeSelect.value : currentDocType;
  const numInput = document.getElementById("manual-skip-number");
  const reasonInput = document.getElementById("manual-skip-reason");

  const num = parseInt(numInput.value, 10);
  const reason = reasonInput.value.trim() || "Used manually on pad";

  if (isNaN(num) || num <= 0) {
    alert("Please enter a valid number");
    return;
  }

  try {
    markNumberAsUsedManually(num, reason, docType);
    closeModal("modal-mark-manual");
    showToast(`${docType === 'lr' ? 'CN' : 'Challan'} No. ${num} marked as used manually.`, "success");

    if (docType === "lr") {
      activeLr.cnNo = getNextLrNumber();
      activeLr.challanNo = activeLr.cnNo;
      document.getElementById("field-lr-cn-no").value = activeLr.cnNo;
      validateLrNumberInput();
    } else {
      activeBilty.challanNo = getNextChallanNumber();
      document.getElementById("field-challan-no").value = activeBilty.challanNo;
      validateChallanNumberInput();
    }

    updateChallanPill();
    updateLivePreview();
  } catch (e) {
    alert(e.message);
  }
}

function closeModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) m.classList.remove("active");
}

function updateChallanPill() {
  const pill = document.getElementById("nav-next-challan");
  if (!pill) return;
  if (currentDocType === "lr") {
    pill.textContent = `LR #${getNextLrNumber()}`;
  } else {
    pill.textContent = `Memo #${getNextChallanNumber()}`;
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

function formatIndianNumber(numStr) {
  if (!numStr) return "";
  const clean = String(numStr).replace(/,/g, "").trim();
  const n = parseFloat(clean);
  if (isNaN(n)) return numStr;
  return n.toLocaleString("en-IN");
}

function formatIndianCurrency(amount) {
  if (!amount) return "";
  const clean = String(amount).replace(/,/g, "").trim();
  const n = parseFloat(clean);
  if (isNaN(n)) return "";
  return "₹ " + n.toLocaleString("en-IN");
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
