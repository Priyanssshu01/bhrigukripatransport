/**
 * storage.js - Local persistence, Challan & CN Number management, Autocomplete indexes, and Data Export/Import
 * Bhrigu Kripa Transport
 */

const STORAGE_KEYS = {
  BILTIES: "bkt_bilties",
  SKIPPED_NUMBERS: "bkt_skipped_numbers",       // Freight Memo skipped pad numbers
  SKIPPED_LR_NUMBERS: "bkt_skipped_lr_numbers", // Lorry Receipt skipped CN numbers
  PARTIES: "bkt_parties",
  VEHICLES: "bkt_vehicles",
  SETTINGS: "bkt_settings"
};

// --- DOCUMENTS (BILTIES & LORRY RECEIPTS) CRUD ---

function getAllBilties() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BILTIES);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Error reading bilties", e);
    return [];
  }
}

function getBiltyById(id) {
  const all = getAllBilties();
  return all.find(b => b.id === id) || null;
}

function getBiltyByChallanNo(challanNo, docType = "memo") {
  const all = getAllBilties();
  const target = parseInt(challanNo, 10);
  return all.find(b => {
    const type = b.docType || "memo";
    if (type !== docType) return false;
    const num = parseInt(type === "lr" ? (b.cnNo || b.challanNo) : b.challanNo, 10);
    return num === target;
  }) || null;
}

function saveBilty(docData) {
  const all = getAllBilties();
  const docType = docData.docType || "memo";
  docData.docType = docType;

  // Validate number collision
  const numField = docType === "lr" ? (docData.cnNo || docData.challanNo) : docData.challanNo;
  const targetNo = parseInt(numField, 10);
  if (isNaN(targetNo) || targetNo <= 0) {
    throw new Error(`Invalid ${docType === "lr" ? "CN" : "Challan"} Number`);
  }

  // Ensure both fields are set
  if (docType === "lr") {
    docData.cnNo = targetNo;
    docData.challanNo = targetNo;
  } else {
    docData.challanNo = targetNo;
  }

  const existingIndex = all.findIndex(b => b.id === docData.id);

  // Check if another document of the SAME type already uses this number
  const collision = all.find(b => {
    if (b.id === docData.id) return false;
    const bType = b.docType || "memo";
    if (bType !== docType) return false;
    const bNum = parseInt(bType === "lr" ? (b.cnNo || b.challanNo) : b.challanNo, 10);
    return bNum === targetNo;
  });

  if (collision) {
    throw new Error(`${docType === "lr" ? "CN" : "Challan"} No. ${targetNo} is already used in a saved ${docType === "lr" ? "Lorry Receipt" : "Freight Memo"}!`);
  }

  // Set timestamps
  const now = new Date().toISOString();
  if (existingIndex >= 0) {
    docData.updatedAt = now;
    all[existingIndex] = { ...all[existingIndex], ...docData };
  } else {
    docData.id = docData.id || "doc_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    docData.createdAt = now;
    docData.updatedAt = now;
    all.push(docData);
  }

  localStorage.setItem(STORAGE_KEYS.BILTIES, JSON.stringify(all));

  // Auto-index party and vehicle for suggestions
  indexPartyAndVehicle(docData);

  // Cloud Sync in background if enabled
  if (typeof BKT_CLOUD !== "undefined" && typeof BKT_CLOUD.pushBilty === "function") {
    BKT_CLOUD.pushBilty(docData);
  }

  return docData;
}

function deleteBilty(id) {
  let all = getAllBilties();
  all = all.filter(b => b.id !== id);
  localStorage.setItem(STORAGE_KEYS.BILTIES, JSON.stringify(all));

  // Cloud Sync delete in background if enabled
  if (typeof BKT_CLOUD !== "undefined" && typeof BKT_CLOUD.removeBilty === "function") {
    BKT_CLOUD.removeBilty(id);
  }

  return true;
}

// --- NUMBER LOGIC & SKIPPED COUNTERS ---

function getSkippedNumbers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SKIPPED_NUMBERS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Error reading skipped numbers", e);
    return [];
  }
}

function getSkippedLrNumbers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SKIPPED_LR_NUMBERS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Error reading skipped LR numbers", e);
    return [];
  }
}

function markNumberAsUsedManually(number, reason = "Marked used on physical pad", docType = "memo") {
  const num = parseInt(number, 10);
  if (isNaN(num) || num <= 0) {
    throw new Error(`Invalid ${docType === "lr" ? "CN" : "Challan"} Number`);
  }

  // Check if already in documents
  if (getBiltyByChallanNo(num, docType)) {
    throw new Error(`${docType === "lr" ? "CN" : "Challan"} No. ${num} is already used in saved records.`);
  }

  const key = docType === "lr" ? STORAGE_KEYS.SKIPPED_LR_NUMBERS : STORAGE_KEYS.SKIPPED_NUMBERS;
  const skipped = docType === "lr" ? getSkippedLrNumbers() : getSkippedNumbers();

  if (skipped.some(s => s.number === num)) {
    throw new Error(`${docType === "lr" ? "CN" : "Challan"} No. ${num} is already marked as used.`);
  }

  skipped.push({
    number: num,
    date: new Date().toLocaleDateString("en-GB"),
    reason: reason
  });

  localStorage.setItem(key, JSON.stringify(skipped));
  if (typeof BKT_CLOUD !== "undefined" && typeof BKT_CLOUD.pushSkippedNumbers === "function") {
    BKT_CLOUD.pushSkippedNumbers(docType, skipped);
  }
  return true;
}

function removeSkippedNumber(num, docType = "memo") {
  const target = parseInt(num, 10);
  const key = docType === "lr" ? STORAGE_KEYS.SKIPPED_LR_NUMBERS : STORAGE_KEYS.SKIPPED_NUMBERS;
  let skipped = docType === "lr" ? getSkippedLrNumbers() : getSkippedNumbers();
  skipped = skipped.filter(s => s.number !== target);
  localStorage.setItem(key, JSON.stringify(skipped));
  if (typeof BKT_CLOUD !== "undefined" && typeof BKT_CLOUD.pushSkippedNumbers === "function") {
    BKT_CLOUD.pushSkippedNumbers(docType, skipped);
  }
  return true;
}

/**
 * Calculates next available Challan Number for Freight Memo:
 * Starting number (default 101) or max(all used/saved memo numbers) + 1
 */
function getNextChallanNumber() {
  const config = getConfig();
  const starting = parseInt(config.startingChallanNo, 10) || 101;
  const allBilties = getAllBilties();
  const skipped = getSkippedNumbers();

  let maxNum = starting - 1;

  allBilties.forEach(b => {
    const type = b.docType || "memo";
    if (type === "memo") {
      const n = parseInt(b.challanNo, 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  });

  skipped.forEach(s => {
    const n = parseInt(s.number, 10);
    if (!isNaN(n) && n > maxNum) maxNum = n;
  });

  return maxNum + 1;
}

/**
 * Calculates next available CN Number for Lorry Receipt (LR):
 * Starting number (default 1) or max(all used/saved LR numbers) + 1
 */
function getNextLrNumber() {
  const config = getConfig();
  const starting = parseInt(config.startingLrNo, 10) || 1;
  const allBilties = getAllBilties();
  const skipped = getSkippedLrNumbers();

  let maxNum = starting - 1;

  allBilties.forEach(b => {
    if (b.docType === "lr") {
      const n = parseInt(b.cnNo || b.challanNo, 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  });

  skipped.forEach(s => {
    const n = parseInt(s.number, 10);
    if (!isNaN(n) && n > maxNum) maxNum = n;
  });

  return maxNum + 1;
}

/**
 * Checks whether a number is already recorded in history or marked skipped
 */
function checkChallanNumberStatus(number, docType = "memo", excludeId = null) {
  const num = parseInt(number, 10);
  if (isNaN(num)) return { isUsed: false };

  const allBilties = getAllBilties();
  const existingBilty = allBilties.find(b => {
    if (b.id === excludeId) return false;
    const bType = b.docType || "memo";
    if (bType !== docType) return false;
    const bNum = parseInt(bType === "lr" ? (b.cnNo || b.challanNo) : b.challanNo, 10);
    return bNum === num;
  });

  if (existingBilty) {
    return {
      isUsed: true,
      type: "bilty",
      record: existingBilty,
      message: `${docType === "lr" ? "CN" : "Challan"} No. ${num} is already used on ${existingBilty.date} for Consignor "${existingBilty.consignor || 'N/A'}"`
    };
  }

  const skipped = docType === "lr" ? getSkippedLrNumbers() : getSkippedNumbers();
  const existingSkipped = skipped.find(s => s.number === num);
  if (existingSkipped) {
    return {
      isUsed: true,
      type: "manual",
      record: existingSkipped,
      message: `${docType === "lr" ? "CN" : "Challan"} No. ${num} was marked as manually used (${existingSkipped.reason || 'Physical pad'}) on ${existingSkipped.date}`
    };
  }

  return { isUsed: false };
}

/**
 * Convenience helper to check if a Challan or CN number is already in use
 */
function isChallanNumberUsed(number, docType = "memo", excludeId = null) {
  const status = checkChallanNumberStatus(number, docType, excludeId);
  return status.isUsed === true;
}

// --- AUTOCOMPLETE DIRECTORY ---

function getSavedParties() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PARTIES);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function getSavedVehicles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.VEHICLES);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function indexPartyAndVehicle(doc) {
  // Index Consignor & Consignee
  const parties = getSavedParties();
  const updateParty = (name, address, gstin) => {
    if (!name || name.trim().length < 2) return;
    const cleanName = name.trim();
    const idx = parties.findIndex(p => p.name.toLowerCase() === cleanName.toLowerCase());
    const entry = {
      name: cleanName,
      address: address ? address.trim() : "",
      gstin: gstin ? gstin.trim().toUpperCase() : ""
    };
    if (idx >= 0) {
      parties[idx] = { ...parties[idx], ...entry };
    } else {
      parties.push(entry);
    }
  };

  const consignorAddress = doc.consignorAddress || doc.address || "";
  const consigneeAddress = doc.consigneeAddress || doc.address || "";
  const consignorGstin = doc.consignorGstin || doc.partyGstin || "";
  const consigneeGstin = doc.consigneeGstin || doc.partyGstin || "";

  updateParty(doc.consignor, consignorAddress, consignorGstin);
  updateParty(doc.consignee, consigneeAddress, consigneeGstin);
  localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(parties));

  // Index Vehicle & Driver
  const truck = (doc.truckNo || doc.vehicleNo || "").trim().toUpperCase();
  if (truck.length >= 3) {
    const vehicles = getSavedVehicles();
    const vIdx = vehicles.findIndex(v => v.truckNo.toUpperCase() === truck);
    const vEntry = {
      truckNo: truck,
      ownerName: (doc.ownerName || "").trim(),
      ownerAddress: (doc.ownerAddress || "").trim(),
      ownerPhone: (doc.ownerPhone || "").trim(),
      driverName: (doc.driverName || "").trim(),
      driverLicense: (doc.driverLicense || "").trim(),
      driverAddress: (doc.driverAddress || "").trim()
    };

    if (vIdx >= 0) {
      vehicles[vIdx] = { ...vehicles[vIdx], ...vEntry };
    } else {
      vehicles.push(vEntry);
    }
    localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(vehicles));
  }
}

function getPartyByName(name) {
  if (!name) return null;
  const parties = getSavedParties();
  const clean = name.trim().toLowerCase();
  return parties.find(p => p.name.toLowerCase() === clean) || null;
}

function getVehicleByNumber(number) {
  if (!number) return null;
  const vehicles = getSavedVehicles();
  const clean = number.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  return vehicles.find(v => (v.truckNo || "").toUpperCase().replace(/[^A-Z0-9]/g, "") === clean) || null;
}

function saveParty(party) {
  if (!party || !party.name || party.name.trim().length < 2) return;
  const parties = getSavedParties();
  const cleanName = party.name.trim();
  const idx = parties.findIndex(p => p.name.toLowerCase() === cleanName.toLowerCase());
  const entry = {
    name: cleanName,
    address: party.address ? party.address.trim() : "",
    gstin: party.gstin ? party.gstin.trim().toUpperCase() : ""
  };
  if (idx >= 0) {
    parties[idx] = { ...parties[idx], ...entry };
  } else {
    parties.push(entry);
  }
  localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(parties));
  if (typeof BKT_CLOUD !== "undefined" && typeof BKT_CLOUD.pushParty === "function") {
    BKT_CLOUD.pushParty(entry);
  }
  return entry;
}

function saveVehicle(veh) {
  if (!veh || !veh.truckNo || veh.truckNo.trim().length < 3) return;
  const truck = veh.truckNo.trim().toUpperCase();
  const vehicles = getSavedVehicles();
  const idx = vehicles.findIndex(v => v.truckNo.toUpperCase() === truck);
  const entry = {
    truckNo: truck,
    ownerName: (veh.ownerName || "").trim(),
    ownerAddress: (veh.ownerAddress || "").trim(),
    ownerPhone: (veh.ownerPhone || "").trim(),
    driverName: (veh.driverName || "").trim(),
    driverLicense: (veh.driverLicense || "").trim(),
    driverAddress: (veh.driverAddress || "").trim()
  };
  if (idx >= 0) {
    vehicles[idx] = { ...vehicles[idx], ...entry };
  } else {
    vehicles.push(entry);
  }
  localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(vehicles));
  if (typeof BKT_CLOUD !== "undefined" && typeof BKT_CLOUD.pushVehicle === "function") {
    BKT_CLOUD.pushVehicle(entry);
  }
  return entry;
}

function recordBackupTaken() {
  localStorage.setItem("bkt_last_backup_time", Date.now().toString());
  localStorage.setItem("bkt_last_backup_count", getAllBilties().length.toString());
}

// --- BACKUP & RESTORE & EXPORT ---

function exportFullBackupJSON() {
  const data = {
    version: "2.0",
    appName: "Bhrigu Kripa Transport Bilty System",
    exportedAt: new Date().toISOString(),
    settings: getConfig(),
    bilties: getAllBilties(),
    skippedNumbers: getSkippedNumbers(),
    skippedLrNumbers: getSkippedLrNumbers(),
    parties: getSavedParties(),
    vehicles: getSavedVehicles()
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Bhrigu_Kripa_Transport_Backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);

  // Update backup tracking
  localStorage.setItem("bkt_last_backup_time", Date.now().toString());
  localStorage.setItem("bkt_last_backup_count", getAllBilties().length.toString());
}

function shouldShowBackupReminder() {
  const bilties = getAllBilties();
  if (bilties.length === 0) return false;
  
  const lastTime = parseInt(localStorage.getItem("bkt_last_backup_time"), 10) || 0;
  const lastCount = parseInt(localStorage.getItem("bkt_last_backup_count"), 10) || 0;
  
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  const timeExpired = lastTime === 0 || (Date.now() - lastTime) > sevenDays;
  const countThreshold = (bilties.length - lastCount) >= 25;
  
  return timeExpired || countThreshold;
}

function restoreBackupJSON(jsonData, mode = "merge") {
  if (!jsonData || typeof jsonData !== "object") {
    throw new Error("Invalid backup JSON format.");
  }

  if (jsonData.settings && mode === "overwrite") {
    saveConfig(jsonData.settings);
  }

  if (Array.isArray(jsonData.bilties)) {
    const normalizedBilties = jsonData.bilties.map(item => ({
      ...item,
      docType: item.docType || "memo"
    }));
    if (mode === "overwrite") {
      localStorage.setItem(STORAGE_KEYS.BILTIES, JSON.stringify(normalizedBilties));
    } else {
      const existing = getAllBilties();
      const existingIds = new Set(existing.map(b => b.id));
      
      normalizedBilties.forEach(item => {
        if (!existingIds.has(item.id)) {
          existing.push(item);
        }
      });
      localStorage.setItem(STORAGE_KEYS.BILTIES, JSON.stringify(existing));
    }
  }

  if (Array.isArray(jsonData.skippedNumbers)) {
    if (mode === "overwrite") {
      localStorage.setItem(STORAGE_KEYS.SKIPPED_NUMBERS, JSON.stringify(jsonData.skippedNumbers));
    } else {
      const existing = getSkippedNumbers();
      const existingSet = new Set(existing.map(s => s.number));
      jsonData.skippedNumbers.forEach(s => {
        if (!existingSet.has(s.number)) existing.push(s);
      });
      localStorage.setItem(STORAGE_KEYS.SKIPPED_NUMBERS, JSON.stringify(existing));
    }
  }

  if (Array.isArray(jsonData.skippedLrNumbers)) {
    if (mode === "overwrite") {
      localStorage.setItem(STORAGE_KEYS.SKIPPED_LR_NUMBERS, JSON.stringify(jsonData.skippedLrNumbers));
    } else {
      const existing = getSkippedLrNumbers();
      const existingSet = new Set(existing.map(s => s.number));
      jsonData.skippedLrNumbers.forEach(s => {
        if (!existingSet.has(s.number)) existing.push(s);
      });
      localStorage.setItem(STORAGE_KEYS.SKIPPED_LR_NUMBERS, JSON.stringify(existing));
    }
  }

  if (Array.isArray(jsonData.parties)) {
    localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(jsonData.parties));
  }
  if (Array.isArray(jsonData.vehicles)) {
    localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(jsonData.vehicles));
  }

  return true;
}

function exportBiltiesToCSV(filterFn = null) {
  let bilties = getAllBilties();
  if (filterFn) {
    bilties = bilties.filter(filterFn);
  }

  if (bilties.length === 0) {
    alert("No documents to export.");
    return;
  }

  // Sort by Document No descending
  bilties.sort((a, b) => {
    const numA = parseInt(a.cnNo || a.challanNo, 10) || 0;
    const numB = parseInt(b.cnNo || b.challanNo, 10) || 0;
    return numA - numB;
  });

  const headers = [
    "Type",
    "Doc No",
    "Date",
    "From",
    "To",
    "Consignor",
    "Consignor GSTIN",
    "Consignee",
    "Consignee GSTIN",
    "Address",
    "Vehicle / Truck No",
    "E-Way Bill No",
    "Invoice No",
    "Description of Goods",
    "Actual Weight",
    "Charged Weight",
    "Goods Value",
    "Freight Amount",
    "Advance",
    "Balance",
    "Payment Type",
    "Delivery Type",
    "GST Payable By",
    "Insurance",
    "Risk",
    "Driver Name",
    "Driver License",
    "Owner Name",
    "Owner Phone"
  ];

  const escapeCSV = (val) => {
    if (val === null || val === undefined) return '""';
    const s = String(val).replace(/"/g, '""');
    return `"${s}"`;
  };

  const rows = bilties.map(b => {
    const isLr = b.docType === "lr";
    const typeLabel = isLr ? "Lorry Receipt" : "Freight Memo";
    const docNo = isLr ? (b.cnNo || b.challanNo || "") : (b.challanNo || "");
    const consignorGstin = b.consignorGstin || b.partyGstin || "";
    const consigneeGstin = b.consigneeGstin || b.partyGstin || "";
    const baseDesc = b.descriptionOfGoods || b.oneTruckLoad || (Array.isArray(b.goodsItems) ? b.goodsItems.map(i => i.text || "").join(" | ") : "");
    const extraDesc = Array.isArray(b.extraItems) && b.extraItems.length ? b.extraItems.map(i => i.desc || "").filter(Boolean).join(" | ") : "";
    const descText = [baseDesc, extraDesc].filter(Boolean).join(" | ");
    const parseAmt = (v) => {
      const n = parseFloat(String(v || "").replace(/,/g, "").trim());
      return isNaN(n) ? 0 : n;
    };
    const memoComputedBalance = (b.freightAmount || b.guaranteeCharge || b.advance)
      ? Math.max(0, parseAmt(b.freightAmount) + parseAmt(b.guaranteeCharge) - parseAmt(b.advance))
      : "";
    const balance = isLr
      ? (b.balanceFreight !== undefined ? b.balanceFreight : "")
      : memoComputedBalance;

    return [
      escapeCSV(typeLabel),
      escapeCSV(docNo),
      escapeCSV(b.date),
      escapeCSV(b.from),
      escapeCSV(b.to),
      escapeCSV(b.consignor),
      escapeCSV(consignorGstin),
      escapeCSV(b.consignee),
      escapeCSV(consigneeGstin),
      escapeCSV(b.address || b.consignorAddress || ""),
      escapeCSV(b.vehicleNo || b.truckNo || ""),
      escapeCSV(b.ewayBillNo || ""),
      escapeCSV(b.invoiceNo || ""),
      escapeCSV(descText),
      escapeCSV(b.actualWeight || ""),
      escapeCSV(b.chargedWeight || ""),
      escapeCSV(b.goodsValue || ""),
      escapeCSV(b.freightAmount || ""),
      escapeCSV(b.advance || ""),
      escapeCSV(balance),
      escapeCSV(b.paymentType || "TO PAY"),
      escapeCSV(b.deliveryType || ""),
      escapeCSV(b.gstPayableBy || ""),
      escapeCSV(b.insuranceType === "insured" ? (b.insuranceCompany || "Insured") : (b.insuranceType || "")),
      escapeCSV(b.risk || "OWNER'S RISK"),
      escapeCSV(b.driverName || ""),
      escapeCSV(b.driverLicense || ""),
      escapeCSV(b.ownerName || ""),
      escapeCSV(b.ownerPhone || "")
    ].join(",");
  });

  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Bhrigu_Kripa_Transport_Records_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
