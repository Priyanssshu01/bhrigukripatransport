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
  document.getElementById("stat-next-challan").textContent = `#${nextMemo}`;
  document.getElementById("stat-skipped-count").textContent = getSkippedNumbers().length;
}

function setupHistoryEventListeners() {
  const searchInput = document.getElementById("filter-search");
  const dateFromInput = document.getElementById("filter-date-from");
  const dateToInput = document.getElementById("filter-date-to");
  const resetBtn = document.getElementById("btn-reset-filters");
  const exportBtn = document.getElementById("btn-export-csv");

  searchInput.addEventListener("input", applyFiltersAndRender);
  dateFromInput.addEventListener("change", applyFiltersAndRender);
  dateToInput.addEventListener("change", applyFiltersAndRender);

  resetBtn.addEventListener("click", () => {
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
  const keyword = (document.getElementById("filter-search").value || "").trim().toLowerCase();
  const dateFrom = document.getElementById("filter-date-from").value;
  const dateTo = document.getElementById("filter-date-to").value;

  // Search match
  if (keyword) {
    const haystack = [
      record.challanNo,
      record.consignor,
      record.consignee,
      record.truckNo,
      record.from,
      record.to,
      record.partyGstin,
      record.driverName,
      record.oneTruckLoad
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

  // Sort descending by Challan No (newest first)
  filtered.sort((a, b) => {
    const numA = parseInt(a.challanNo, 10) || 0;
    const numB = parseInt(b.challanNo, 10) || 0;
    return numB - numA;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9">
          <div class="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom:8px; opacity:0.5;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <p><strong>No Records Found</strong></p>
            <p style="font-size:12px; margin-top:4px;">No bilty matches your current search or date filter.</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(item => {
    const challanNo = item.challanNo || "---";

    let formattedDate = item.date || "";
    const dateParts = formattedDate.split("-");
    if (dateParts.length === 3) {
      formattedDate = `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;
    }

    const freightDisplay = formatIndianCurrency(item.freightAmount) || "-";
    const truckDisplay = item.truckNo || item.vehicleNo || "---";

    return `
      <tr>
        <td>
          <span class="challan-badge"># ${escapeHtml(challanNo)}</span>
        </td>
        <td>${escapeHtml(formattedDate)}</td>
        <td>
          <span class="route-pill">
            <strong>${escapeHtml(item.from || '---')}</strong> ➔ <strong>${escapeHtml(item.to || '---')}</strong>
          </span>
        </td>
        <td><strong>${escapeHtml(item.consignor || '---')}</strong></td>
        <td>${escapeHtml(item.consignee || '---')}</td>
        <td><strong>${escapeHtml(truckDisplay)}</strong></td>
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
            <a href="index.html?edit=${encodeURIComponent(item.id)}" class="btn btn-sm btn-secondary" title="Edit Record">
              ✏️ Edit
            </a>
            <a href="index.html?duplicate=${encodeURIComponent(item.id)}" class="btn btn-sm btn-outline" title="Duplicate into New Bilty">
              📋 Duplicate
            </a>
            <button type="button" class="btn btn-sm btn-danger" title="Delete Record" onclick="confirmDeleteBilty('${item.id}', '${challanNo}')">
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
  const copies = config.copies || DEFAULT_CONFIG.copies;

  let formattedDate = "";
  if (item.date) {
    const parts = item.date.split("-");
    if (parts.length === 3) formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
    else formattedDate = item.date;
  }

  const freightWords = item.freightAmount ? numberToIndianWords(item.freightAmount) : "";

  printContainer.innerHTML = copies.map(copy => {
    return generateSingleCopyHTML(copy, item, formattedDate, freightWords, config);
  }).join("");

  printContainer.style.display = "block";
  window.print();

  setTimeout(() => {
    printContainer.style.display = "none";
  }, 1000);
}

function confirmDeleteBilty(id, challanNo) {
  if (confirm(`Are you sure you want to DELETE Challan No. ${challanNo}?\n\nThis cannot be undone.`)) {
    deleteBilty(id);
    showToast(`Challan No. ${challanNo} deleted.`, "info");
    renderHistoryView();
  }
}
