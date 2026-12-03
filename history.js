/**
 * history.js - History records table, search, filtering, and reprint actions for Freight Settlement Memo
 * Bhrigu Kripa Transport
 */

document.addEventListener("DOMContentLoaded", () => {
  renderHistoryView();
  setupHistoryEventListeners();
});

let allRecords = [];

function renderHistoryView() {
  allRecords = getAllBilties();
  updateSummaryStats(allRecords);
  applyFiltersAndRender();
}

function updateSummaryStats(records) {
  document.getElementById("stat-total-count").textContent = records.length;

  const totalFreight = records.reduce((sum, r) => {
    const val = parseFloat(r.freightAmount);
    return sum + (isNaN(val) ? 0 : val);
  }, 0);
  document.getElementById("stat-total-freight").textContent = "₹ " + totalFreight.toLocaleString("en-IN");

  const nextMemo = getNextChallanNumber();
  const nextLr = getNextLrNumber();
  document.getElementById("stat-next-challan").textContent = `#${nextMemo} / #${nextLr}`;
  document.getElementById("stat-skipped-count").textContent = getSkippedNumbers().length + getSkippedLrNumbers().length;
}

function setupHistoryEventListeners() {
  const typeFilter = document.getElementById("filter-type");
  const searchInput = document.getElementById("filter-search");
  const dateFromInput = document.getElementById("filter-date-from");
  const dateToInput = document.getElementById("filter-date-to");
  const resetBtn = document.getElementById("btn-reset-filters");
  const exportBtn = document.getElementById("btn-export-csv");

  if (typeFilter) typeFilter.addEventListener("change", applyFiltersAndRender);
  searchInput.addEventListener("input", applyFiltersAndRender);
  dateFromInput.addEventListener("change", applyFiltersAndRender);
  dateToInput.addEventListener("change", applyFiltersAndRender);

  resetBtn.addEventListener("click", () => {
    if (typeFilter) typeFilter.value = "all";
    searchInput.value = "";
    dateFromInput.value = "";
    dateToInput.value = "";
    applyFiltersAndRender();
  });

  exportBtn.addEventListener("click", () => {
    exportBiltiesToCSV(record => filterPredicate(record));
  });
}

function filterPredicate(record) {
  const typeFilter = document.getElementById("filter-type") ? document.getElementById("filter-type").value : "all";
  const recType = record.docType || "memo";
  if (typeFilter !== "all" && recType !== typeFilter) {
    return false;
  }

  const keyword = (document.getElementById("filter-search").value || "").trim().toLowerCase();
  const dateFrom = document.getElementById("filter-date-from").value;
  const dateTo = document.getElementById("filter-date-to").value;

  // Search match
  if (keyword) {
    const haystack = [
      record.challanNo,
      record.cnNo,
      record.ewayBillNo,
      record.invoiceNo,
      record.consignor,
      record.consignorGstin,
      record.consignee,
      record.consigneeGstin,
      record.truckNo,
      record.vehicleNo,
      record.from,
      record.to,
      record.partyGstin,
      record.driverName,
      record.oneTruckLoad,
      record.descriptionOfGoods
    ].filter(Boolean).join(" ").toLowerCase();

    if (!haystack.includes(keyword)) {
      return false;
    }
  }

  // Date range match
  if (dateFrom && record.date && record.date < dateFrom) {
    return false;
  }
  if (dateTo && record.date && record.date > dateTo) {
    return false;
  }

  return true;
}

function applyFiltersAndRender() {
  const tbody = document.getElementById("records-table-body");
  if (!tbody) return;

  const filtered = allRecords.filter(filterPredicate);

  // Sort descending by Document No (newest first)
  filtered.sort((a, b) => {
    const numA = parseInt(a.cnNo || a.challanNo, 10) || 0;
    const numB = parseInt(b.cnNo || b.challanNo, 10) || 0;
    return numB - numA;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="10">
          <div class="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom:8px; opacity:0.5;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <p><strong>No Records Found</strong></p>
            <p style="font-size:12px; margin-top:4px;">No document matches your current search or date filter.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(item => {
    const isLr = item.docType === "lr";
    const typeLabel = isLr ? "Lorry Receipt" : "Freight Memo";
    const badgeClass = isLr ? "badge-lr" : "badge-memo";
    const docNo = isLr ? (item.cnNo || item.challanNo || "---") : (item.challanNo || "---");

    let formattedDate = item.date || "";
    const dateParts = formattedDate.split("-");
    if (dateParts.length === 3) {
      formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
    }

    const freightDisplay = formatIndianCurrency(item.freightAmount) || "-";
    const vehicleDisplay = item.vehicleNo || item.truckNo || "---";

    return `
      <tr>
        <td>
          <span class="badge ${badgeClass}">${typeLabel}</span>
        </td>
        <td>
          <span class="challan-badge"># ${escapeHtml(docNo)}</span>
        </td>
        <td>${escapeHtml(formattedDate)}</td>
        <td>
          <span class="route-pill">
            <strong>${escapeHtml(item.from || '---')}</strong> ➔ <strong>${escapeHtml(item.to || '---')}</strong>
          </span>
        </td>
        <td><strong>${escapeHtml(item.consignor || '---')}</strong></td>
        <td>${escapeHtml(item.consignee || '---')}</td>
        <td><strong>${escapeHtml(vehicleDisplay)}</strong></td>
        <td style="font-weight:700; color:var(--primary);">${freightDisplay}</td>
        <td>
          <span style="font-size:11.5px; padding:2px 6px; border-radius:3px; background:#f1f5f9; font-weight:600;">
            ${escapeHtml(item.paymentType || 'TO PAY')}
          </span>
        </td>
        <td style="text-align: right;">
          <div class="action-icons" style="justify-content: flex-end;">
            <button type="button" class="btn btn-sm btn-success" title="Print All 3 Copies" onclick="printBiltyDirectly('${item.id}')">
              🖨️ Print (3)
            </button>
            <a href="index.html?type=${item.docType || 'memo'}&edit=${encodeURIComponent(item.id)}" class="btn btn-sm btn-secondary" title="Edit Record">
              ✏️ Edit
            </a>
            <a href="index.html?type=${item.docType || 'memo'}&duplicate=${encodeURIComponent(item.id)}" class="btn btn-sm btn-outline" title="Duplicate into New Document">
              📋 Duplicate
            </a>
            <a href="index.html?type=${isLr ? 'memo' : 'lr'}&syncFrom=${encodeURIComponent(item.id)}" class="btn btn-sm btn-outline" title="Create Synced ${isLr ? 'Freight Memo' : 'Lorry Receipt'}" style="color:#0369a1; border-color:#bae6fd; background:#f0f9ff;">
              ⇄ ${isLr ? 'To Memo' : 'To LR'}
            </a>
            <button type="button" class="btn btn-sm btn-danger" title="Delete Record" onclick="confirmDeleteBilty('${item.id}', '${docNo}', '${item.docType || 'memo'}')">
              🗑️
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function printBiltyDirectly(id) {
  const item = getBiltyById(id);
  if (!item) {
    showToast("Document record not found.", "error");
    return;
  }

  const printContainer = document.getElementById("history-print-container");
  const config = getConfig();
  const isLr = item.docType === "lr";

  let formattedDate = "";
  if (item.date) {
    const parts = item.date.split("-");
    if (parts.length === 3) formattedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
    else formattedDate = item.date;
  }

  const freightWords = item.freightAmount ? numberToIndianWords(item.freightAmount) : "";

  if (isLr && typeof generateSingleCopyLrHTML === "function") {
    const copies = config.copiesLr || DEFAULT_CONFIG.copiesLr;
    printContainer.innerHTML = copies.map(copy => {
      return generateSingleCopyLrHTML(copy, item, formattedDate, freightWords, config);
    }).join("");
  } else {
    const copies = config.copies || DEFAULT_CONFIG.copies;
    printContainer.innerHTML = copies.map(copy => {
      return generateSingleCopyHTML(copy, item, formattedDate, freightWords, config);
    }).join("");
  }

  printContainer.style.display = "block";
  window.print();

  setTimeout(() => {
    printContainer.style.display = "none";
  }, 1000);
}

function confirmDeleteBilty(id, docNo, docType = "memo") {
  const label = docType === "lr" ? "LR CN No." : "Challan No.";
  if (confirm(`Are you sure you want to DELETE ${label} ${docNo}?\n\nThis cannot be undone.`)) {
    deleteBilty(id);
    showToast(`${label} ${docNo} deleted.`, "info");
    renderHistoryView();
  }
}
