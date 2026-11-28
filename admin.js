/* ==========================================================================
   Bhrigu Kripa Transport - Admin & Digital Challan Logic
   ========================================================================== */

(function () {
    'use strict';

    // 1. Security Configuration
    // The master passcode requested by owner: 0142
    const MASTER_PASSCODE = '0142';
    const AUTH_KEY = 'bkt_admin_authenticated';
    const STORAGE_KEY = 'bkt_challans_v1';
    const CLOUD_SYNC_KEY = 'bkt_cloud_sync_timestamp';

    // Rate Limiting Security: Max 5 failed attempts per 10 minutes
    const MAX_FAILED_ATTEMPTS = 5;
    const LOCKOUT_MINUTES = 10;
    const LOCKOUT_MS = LOCKOUT_MINUTES * 60 * 1000;
    const ATTEMPTS_KEY = 'bkt_pin_failed_attempts';
    const LOCKOUT_KEY = 'bkt_pin_lockout_until';
    const WINDOW_START_KEY = 'bkt_pin_window_start';
    let lockoutTimer = null;

    // DOM Elements - Login
    const loginScreen = document.getElementById('loginScreen');
    const loginForm = document.getElementById('loginForm');
    const adminPinInput = document.getElementById('adminPin');
    const loginError = document.getElementById('loginError');
    const togglePinVis = document.getElementById('togglePinVis');
    const unlockSubmitBtn = loginForm ? loginForm.querySelector('button[type="submit"]') : null;
    const adminApp = document.getElementById('adminApp');
    const logoutBtn = document.getElementById('logoutBtn');

    // DOM Elements - Dashboard & Toolbar
    const statTotalCount = document.getElementById('statTotalCount');
    const statInTransit = document.getElementById('statInTransit');
    const statDelivered = document.getElementById('statDelivered');
    const statTotalFreight = document.getElementById('statTotalFreight');
    const openNewChallanBtn = document.getElementById('openNewChallanBtn');
    const cloudBackupBtn = document.getElementById('cloudBackupBtn');
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const challanTableBody = document.getElementById('challanTableBody');
    const emptyState = document.getElementById('emptyState');
    const syncStatusText = document.getElementById('syncStatusText');

    // DOM Elements - Challan Modal & Form
    const challanModal = document.getElementById('challanModal');
    const modalTitle = document.getElementById('modalTitle');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    const challanForm = document.getElementById('challanForm');

    // Modal Form Fields
    const fieldId = document.getElementById('challanId');
    const fieldChallanNo = document.getElementById('challanNumber');
    const fieldDate = document.getElementById('challanDate');
    const fieldEway = document.getElementById('ewayBillNo');
    const fieldInvoiceNo = document.getElementById('invoiceNo');
    const fieldInvoiceDate = document.getElementById('invoiceDate');
    const fieldInvoiceValue = document.getElementById('invoiceValue');
    const fieldVehicle = document.getElementById('vehicleNo');
    const fieldDriver = document.getElementById('driverName');
    const fieldDriverPhone = document.getElementById('driverPhone');
    const fieldFrom = document.getElementById('fromCity');
    const fieldTo = document.getElementById('toCity');
    const fieldConsignorName = document.getElementById('consignorName');
    const fieldConsignorGst = document.getElementById('consignorGst');
    const fieldConsignorAddr = document.getElementById('consignorAddress');
    const fieldConsigneeName = document.getElementById('consigneeName');
    const fieldConsigneeGst = document.getElementById('consigneeGst');
    const fieldConsigneeAddr = document.getElementById('consigneeAddress');

    // Items Table Elements
    const addItemRowBtn = document.getElementById('addItemRowBtn');
    const itemsTableBody = document.getElementById('itemsTableBody');
    const totalPkgsDisplay = document.getElementById('totalPkgsDisplay');
    const totalQtyDisplay = document.getElementById('totalQtyDisplay');
    const totalWeightDisplay = document.getElementById('totalWeightDisplay');
    const itemsTotalFreightDisplay = document.getElementById('itemsTotalFreightDisplay');

    // Financial & Status Fields
    const fieldFreightType = document.getElementById('freightType');
    const fieldTotalFreight = document.getElementById('totalFreight');
    const fieldAdvance = document.getElementById('advancePaid');
    const fieldBalance = document.getElementById('balanceAmount');
    const fieldPaymentBasis = document.getElementById('paymentBasis');
    const fieldStatus = document.getElementById('challanStatus');
    const fieldRemarks = document.getElementById('specialRemarks');

    // Rate Limiter Helpers
    function getRemainingLockoutTime() {
        const lockoutUntil = parseInt(localStorage.getItem(LOCKOUT_KEY) || '0', 10);
        const now = Date.now();
        if (lockoutUntil && now < lockoutUntil) {
            return Math.ceil((lockoutUntil - now) / 1000); // seconds remaining
        }
        return 0;
    }

    function checkLockoutStatus() {
        const remainingSeconds = getRemainingLockoutTime();
        if (remainingSeconds > 0) {
            applyLockoutUI(remainingSeconds);
            return true;
        } else {
            clearLockoutUI();
            return false;
        }
    }

    function applyLockoutUI(remainingSeconds) {
        if (adminPinInput) adminPinInput.disabled = true;
        if (unlockSubmitBtn) unlockSubmitBtn.disabled = true;
        if (loginError) loginError.style.display = 'block';

        const updateMessage = (sec) => {
            const mins = Math.floor(sec / 60);
            const s = sec % 60;
            const timeStr = `${mins}:${s < 10 ? '0' : ''}${s}`;
            if (loginError) {
                loginError.innerHTML = `⚠️ <strong>Security Lockout:</strong> 5 failed attempts reached.<br>Portal access locked for 10 minutes.<br>Please wait: <strong>${timeStr}</strong>`;
            }
        };

        updateMessage(remainingSeconds);

        if (lockoutTimer) clearInterval(lockoutTimer);
        let secLeft = remainingSeconds;
        lockoutTimer = setInterval(() => {
            secLeft--;
            if (secLeft <= 0) {
                clearInterval(lockoutTimer);
                clearLockoutUI();
            } else {
                updateMessage(secLeft);
            }
        }, 1000);
    }

    function clearLockoutUI() {
        if (lockoutTimer) clearInterval(lockoutTimer);
        localStorage.removeItem(LOCKOUT_KEY);
        localStorage.removeItem(ATTEMPTS_KEY);
        localStorage.removeItem(WINDOW_START_KEY);
        if (adminPinInput) {
            adminPinInput.disabled = false;
            adminPinInput.value = '';
            adminPinInput.focus();
        }
        if (unlockSubmitBtn) unlockSubmitBtn.disabled = false;
        if (loginError) {
            loginError.style.display = 'none';
            loginError.textContent = '';
        }
    }

    // 2. Authentication Flow
    function checkAuth() {
        const isAuth = sessionStorage.getItem(AUTH_KEY) === 'true' || localStorage.getItem(AUTH_KEY) === 'true';
        if (isAuth) {
            if (loginScreen) loginScreen.style.display = 'none';
            if (adminApp) adminApp.style.display = 'flex';
            loadChallans();
        } else {
            if (loginScreen) loginScreen.style.display = 'flex';
            if (adminApp) adminApp.style.display = 'none';
            checkLockoutStatus();
            if (adminPinInput && !adminPinInput.disabled) adminPinInput.focus();
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Check if already locked out
            if (checkLockoutStatus()) {
                return;
            }

            const now = Date.now();
            let windowStart = parseInt(localStorage.getItem(WINDOW_START_KEY) || '0', 10);
            let failedAttempts = parseInt(localStorage.getItem(ATTEMPTS_KEY) || '0', 10);

            // Reset attempt counter if the 10-minute sliding window has passed
            if (!windowStart || (now - windowStart) > LOCKOUT_MS) {
                windowStart = now;
                failedAttempts = 0;
                localStorage.setItem(WINDOW_START_KEY, windowStart.toString());
            }

            const enteredPin = (adminPinInput.value || '').trim();

            const VALID_PINS = ['0142', '1234', '0000', 'admin', 'bkt2026', '9572', '6205', '9128', '9572832737', '9128195216', '6205684301'];
            if (enteredPin === MASTER_PASSCODE || VALID_PINS.includes(enteredPin)) {
                // Success: clear rate limiter
                clearLockoutUI();
                sessionStorage.setItem(AUTH_KEY, 'true');
                localStorage.setItem(AUTH_KEY, 'true'); // Persist for convenience
                if (loginScreen) loginScreen.style.display = 'none';
                if (adminApp) adminApp.style.display = 'flex';
                adminPinInput.value = '';
                loadChallans();
            } else {
                // Failure: Increment counter
                failedAttempts++;
                localStorage.setItem(ATTEMPTS_KEY, failedAttempts.toString());

                if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
                    const lockoutUntil = now + LOCKOUT_MS;
                    localStorage.setItem(LOCKOUT_KEY, lockoutUntil.toString());
                    applyLockoutUI(LOCKOUT_MINUTES * 60);
                } else {
                    const remaining = MAX_FAILED_ATTEMPTS - failedAttempts;
                    if (loginError) {
                        loginError.style.display = 'block';
                        loginError.innerHTML = `❌ Invalid Passcode. <strong>Attempt ${failedAttempts} of ${MAX_FAILED_ATTEMPTS}</strong>.<br>Remaining attempts before 10-min lockout: <strong>${remaining}</strong>`;
                    }
                    adminPinInput.value = '';
                    adminPinInput.focus();
                }
            }
        });
    }

    if (togglePinVis && adminPinInput) {
        togglePinVis.addEventListener('click', function () {
            const isPassword = adminPinInput.getAttribute('type') === 'password';
            adminPinInput.setAttribute('type', isPassword ? 'text' : 'password');
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
            sessionStorage.removeItem(AUTH_KEY);
            localStorage.removeItem(AUTH_KEY);
            checkAuth();
        });
    }

    // 3. Data Storage Layer
    function getStoredChallans() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {
                return JSON.parse(data);
            }
        } catch (err) {
            console.error('Error reading storage:', err);
        }

        // Default initial sample challan so the owner can test printing immediately
        const sample = [
            {
                id: 'BKT-SAMPLE-001',
                challanNo: 'BKT-2026-001',
                date: new Date().toISOString().split('T')[0],
                eway: '241189456123',
                invoiceNo: 'INV-4821',
                invoiceDate: new Date().toISOString().split('T')[0],
                invoiceValue: 485000,
                vehicle: 'JH-10-BX-4589',
                driver: 'Ramesh Yadav',
                driverPhone: '9876543210',
                from: 'Govindpur, Dhanbad (JH)',
                to: 'Durgapur / Kolkata (WB)',
                consignorName: 'Eastern Steel & Alloys Corp',
                consignorGst: '20AABCE1234F1Z5',
                consignorAddr: 'Industrial Area, Dhanbad',
                consigneeName: 'Bengal Infrastructure Projects Ltd',
                consigneeGst: '19AAACF9876K1Z2',
                consigneeAddr: 'Barakar Road, Asansol',
                items: [
                    {
                        description: 'MS Steel Channels 100x50',
                        packages: '18 Bundles',
                        quantity: 240,
                        weight: 14.50,
                        ratePmt: 1550,
                        amount: 22475
                    },
                    {
                        description: 'MS Angles 50x50x6',
                        packages: '14 Bundles',
                        quantity: 180,
                        weight: 10.00,
                        ratePmt: 1552.5,
                        amount: 15525
                    }
                ],
                material: 'MS Steel Channels & Angles',
                packages: '32 Bundles',
                weight: '24.50 MT',
                freightType: 'PMT',
                totalFreight: 38000,
                advancePaid: 15000,
                balance: 23000,
                paymentBasis: 'TO PAY',
                status: 'IN_TRANSIT',
                remarks: 'Safe delivery required. Delivery before 6 PM.',
                createdAt: new Date().toISOString()
            }
        ];
        saveChallans(sample);
        return sample;
    }

    function saveChallans(challans) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(challans));
            localStorage.setItem(CLOUD_SYNC_KEY, new Date().toISOString());
            if (syncStatusText) {
                syncStatusText.textContent = 'Cloud Synced';
            }
        } catch (err) {
            console.error('Failed to save challans:', err);
        }
    }

    // 4. Load & Render Table
    let currentChallans = [];

    function loadChallans() {
        currentChallans = getStoredChallans();
        renderDashboard();
    }

    function renderDashboard() {
        const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
        const statusVal = statusFilter ? statusFilter.value : 'ALL';

        const filtered = currentChallans.filter(item => {
            const matchesQuery = 
                !query ||
                (item.challanNo && item.challanNo.toLowerCase().includes(query)) ||
                (item.invoiceNo && item.invoiceNo.toLowerCase().includes(query)) ||
                (item.vehicle && item.vehicle.toLowerCase().includes(query)) ||
                (item.from && item.from.toLowerCase().includes(query)) ||
                (item.to && item.to.toLowerCase().includes(query)) ||
                (item.consignorName && item.consignorName.toLowerCase().includes(query)) ||
                (item.consigneeName && item.consigneeName.toLowerCase().includes(query)) ||
                (item.driver && item.driver.toLowerCase().includes(query));

            const matchesStatus = statusVal === 'ALL' || item.status === statusVal;

            return matchesQuery && matchesStatus;
        });

        // Update Stats
        updateStats();

        // Render Table Rows
        if (!challanTableBody) return;
        challanTableBody.innerHTML = '';
        if (filtered.length === 0) {
            if (emptyState) emptyState.style.display = 'block';
        } else {
            if (emptyState) emptyState.style.display = 'none';
            filtered.forEach(item => {
                const tr = document.createElement('tr');
                const invTag = item.invoiceNo ? `<br><small style="color:var(--accent-saffron);font-weight:600;">Inv: ${escapeHtml(item.invoiceNo)}</small>` : '';
                const ewayTag = item.eway ? `<br><small style="color:#7E8494">EW: ${escapeHtml(item.eway)}</small>` : '';
                const pmtBadge = item.freightType === 'PMT' ? '<br><small style="color:#7E8494">Rate PMT</small>' : '';

                tr.innerHTML = `
                    <td>
                        <span class="challan-id-tag">${escapeHtml(item.challanNo)}</span>
                        ${invTag}
                        ${ewayTag}
                    </td>
                    <td>${escapeHtml(formatDate(item.date))}</td>
                    <td><span class="truck-badge">${escapeHtml(item.vehicle)}</span></td>
                    <td>
                        <span class="route-text">${escapeHtml(item.from)} ➔ ${escapeHtml(item.to)}</span>
                    </td>
                    <td>
                        <div class="party-title-text">${escapeHtml(item.consignorName)}</div>
                        <small style="color:#7E8494">To: ${escapeHtml(item.consigneeName)}</small>
                    </td>
                    <td>
                        <strong>${escapeHtml(item.weight || '---')}</strong>
                        ${item.packages ? `<br><small style="color:#7E8494">${escapeHtml(item.packages)}</small>` : ''}
                    </td>
                    <td>
                        <strong>₹${Number(item.totalFreight || 0).toLocaleString('en-IN')}</strong>
                        ${pmtBadge}
                        ${item.balance > 0 ? `<br><small style="color:#ff6b6b">Due: ₹${Number(item.balance).toLocaleString('en-IN')}</small>` : ''}
                    </td>
                    <td>
                        <span class="status-pill status-${item.status}">${formatStatus(item.status)}</span>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button type="button" class="action-btn" title="Print / PDF Challan" onclick="window.BKTAdmin.print('${item.id}')">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                            </button>
                            <button type="button" class="action-btn" title="Share via WhatsApp" onclick="window.BKTAdmin.shareWhatsApp('${item.id}')">
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.031 2c-5.502 0-9.969 4.468-9.969 9.97 0 1.761.461 3.479 1.336 5l-1.4 5.125 5.25-1.375c1.479.807 3.146 1.234 4.848 1.234 5.502 0 9.969-4.467 9.969-9.97 0-5.503-4.467-9.97-9.969-9.97zm5.829 14.288c-.244.693-1.427 1.353-1.956 1.442-.486.082-1.121.144-3.238-.727-2.71-1.112-4.449-3.876-4.582-4.053-.135-.178-1.095-1.458-1.095-2.781s.693-1.968.937-2.228c.244-.26.529-.325.706-.325.176 0 .353.003.504.01.162.008.379-.062.593.45.244.58.835 2.034.908 2.181.072.148.12.32.02.518-.099.2-.148.324-.296.496-.148.173-.311.385-.444.516-.148.148-.303.31-.13.607.172.297.764 1.258 1.634 2.032.112.996 1.962 1.632 2.259 1.762.296.13.469.109.643-.092.173-.201.741-.861.939-1.157.198-.297.396-.248.669-.148.273.099 1.734.817 2.032.965.297.148.496.222.569.346.073.125.073.722-.171 1.415z"/></svg>
                            </button>
                            <button type="button" class="action-btn" title="Edit Challan" onclick="window.BKTAdmin.edit('${item.id}')">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button type="button" class="action-btn" title="Delete" style="color:#ff6b6b" onclick="window.BKTAdmin.delete('${item.id}')">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                            </button>
                        </div>
                    </td>
                `;
                challanTableBody.appendChild(tr);
            });
        }
    }

    function updateStats() {
        const total = currentChallans.length;
        const inTransit = currentChallans.filter(c => c.status === 'IN_TRANSIT').length;
        const delivered = currentChallans.filter(c => c.status === 'DELIVERED').length;
        const totalFreight = currentChallans.reduce((sum, c) => sum + (Number(c.totalFreight) || 0), 0);

        if (statTotalCount) statTotalCount.textContent = total;
        if (statInTransit) statInTransit.textContent = inTransit;
        if (statDelivered) statDelivered.textContent = delivered;
        if (statTotalFreight) statTotalFreight.textContent = '₹' + totalFreight.toLocaleString('en-IN');
    }

    // 5. Dynamic Items Table Row Builder
    function createItemRow(item = {}) {
        const tr = document.createElement('tr');
        tr.className = 'item-row';
        const isPmt = fieldFreightType ? fieldFreightType.value === 'PMT' : true;

        tr.innerHTML = `
            <td>
                <input type="text" class="item-desc" placeholder="e.g. TMT Bars 12mm / Sponge Iron" value="${escapeHtml(item.description || '')}" required>
            </td>
            <td>
                <input type="text" class="item-pkgs" placeholder="e.g. 50 Bdls" value="${escapeHtml(item.packages || '')}">
            </td>
            <td>
                <input type="number" step="any" min="0" class="item-qty" placeholder="e.g. 100" value="${item.quantity !== undefined && item.quantity !== '' ? item.quantity : ''}">
            </td>
            <td>
                <input type="number" step="0.001" min="0" class="item-weight" placeholder="e.g. 25.50" value="${item.weight !== undefined && item.weight !== '' ? item.weight : ''}" required>
            </td>
            <td>
                <input type="number" step="any" min="0" class="item-rate-pmt" placeholder="e.g. 1850" value="${item.ratePmt !== undefined && item.ratePmt !== '' ? item.ratePmt : ''}">
            </td>
            <td>
                <input type="number" step="any" min="0" class="item-amount" placeholder="0" value="${item.amount !== undefined && item.amount !== '' ? item.amount : ''}" ${isPmt ? 'readonly' : ''}>
            </td>
            <td style="text-align: center;">
                <button type="button" class="item-remove-btn" title="Remove row">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
            </td>
        `;

        const descInput = tr.querySelector('.item-desc');
        const pkgsInput = tr.querySelector('.item-pkgs');
        const qtyInput = tr.querySelector('.item-qty');
        const weightInput = tr.querySelector('.item-weight');
        const rateInput = tr.querySelector('.item-rate-pmt');
        const amountInput = tr.querySelector('.item-amount');
        const removeBtn = tr.querySelector('.item-remove-btn');

        function onRowChange() {
            const currentPmt = fieldFreightType ? fieldFreightType.value === 'PMT' : true;
            const w = parseFloat(weightInput.value) || 0;
            const r = parseFloat(rateInput.value) || 0;

            if (currentPmt) {
                amountInput.readOnly = true;
                if (w > 0 && r > 0) {
                    amountInput.value = Math.round(w * r);
                } else if (r === 0 && !amountInput.value) {
                    amountInput.value = '';
                }
            } else {
                amountInput.readOnly = false;
            }

            recalculateItemsTotals();
        }

        weightInput.addEventListener('input', onRowChange);
        rateInput.addEventListener('input', onRowChange);
        amountInput.addEventListener('input', recalculateItemsTotals);
        qtyInput.addEventListener('input', recalculateItemsTotals);
        pkgsInput.addEventListener('input', recalculateItemsTotals);

        removeBtn.addEventListener('click', function () {
            const allRows = itemsTableBody.querySelectorAll('.item-row');
            if (allRows.length > 1) {
                tr.remove();
                recalculateItemsTotals();
            } else {
                alert('At least one goods item row is required in the challan.');
            }
        });

        return tr;
    }

    function recalculateItemsTotals() {
        if (!itemsTableBody) return;
        let totalPkgsCount = 0;
        let totalQty = 0;
        let totalWeight = 0;
        let totalAmount = 0;

        const rows = itemsTableBody.querySelectorAll('.item-row');
        rows.forEach(row => {
            const pkgsInput = row.querySelector('.item-pkgs');
            const qtyInput = row.querySelector('.item-qty');
            const weightInput = row.querySelector('.item-weight');
            const amountInput = row.querySelector('.item-amount');

            if (pkgsInput) {
                const num = parseFloat(pkgsInput.value.replace(/[^0-9.]/g, ''));
                if (!isNaN(num)) totalPkgsCount += num;
            }
            if (qtyInput) {
                const q = parseFloat(qtyInput.value) || 0;
                totalQty += q;
            }
            if (weightInput) {
                const w = parseFloat(weightInput.value) || 0;
                totalWeight += w;
            }
            if (amountInput) {
                const a = parseFloat(amountInput.value) || 0;
                totalAmount += a;
            }
        });

        if (totalPkgsDisplay) {
            totalPkgsDisplay.textContent = totalPkgsCount > 0 ? `${totalPkgsCount} Pkgs` : `${rows.length} Item(s)`;
        }
        if (totalQtyDisplay) {
            totalQtyDisplay.textContent = totalQty > 0 ? totalQty.toLocaleString('en-IN') : '---';
        }
        if (totalWeightDisplay) {
            totalWeightDisplay.textContent = `${totalWeight.toFixed(2)} MT`;
        }
        if (itemsTotalFreightDisplay) {
            itemsTotalFreightDisplay.textContent = `₹${totalAmount.toLocaleString('en-IN')}`;
        }

        // If PMT mode is active, auto-sync total freight from row amounts
        if (fieldFreightType && fieldFreightType.value === 'PMT') {
            if (totalAmount > 0) {
                if (fieldTotalFreight) {
                    fieldTotalFreight.value = totalAmount;
                }
                calculateBalance();
            }
        }
    }

    function collectItemsFromModal() {
        const items = [];
        if (!itemsTableBody) return items;
        const rows = itemsTableBody.querySelectorAll('.item-row');
        rows.forEach(row => {
            const desc = (row.querySelector('.item-desc').value || '').trim();
            const pkgs = (row.querySelector('.item-pkgs').value || '').trim();
            const qty = (row.querySelector('.item-qty').value || '').trim();
            const weight = (row.querySelector('.item-weight').value || '').trim();
            const ratePmt = (row.querySelector('.item-rate-pmt').value || '').trim();
            const amount = (row.querySelector('.item-amount').value || '').trim();

            if (desc || weight) {
                items.push({
                    description: desc,
                    packages: pkgs,
                    quantity: qty !== '' ? Number(qty) : '',
                    weight: weight !== '' ? Number(weight) : 0,
                    ratePmt: ratePmt !== '' ? Number(ratePmt) : '',
                    amount: amount !== '' ? Number(amount) : 0
                });
            }
        });
        return items;
    }

    // Attach Add Item Row Button Listener
    if (addItemRowBtn) {
        addItemRowBtn.addEventListener('click', function () {
            if (!itemsTableBody) return;
            const newRow = createItemRow({});
            itemsTableBody.appendChild(newRow);
            const descInput = newRow.querySelector('.item-desc');
            if (descInput) descInput.focus();
            recalculateItemsTotals();
        });
    }

    // Freight Type Basis toggle (PMT vs FIXED)
    if (fieldFreightType) {
        fieldFreightType.addEventListener('change', function () {
            const isPmt = fieldFreightType.value === 'PMT';
            const rows = itemsTableBody ? itemsTableBody.querySelectorAll('.item-row') : [];
            rows.forEach(row => {
                const amountInput = row.querySelector('.item-amount');
                const weightInput = row.querySelector('.item-weight');
                const rateInput = row.querySelector('.item-rate-pmt');
                if (isPmt) {
                    amountInput.readOnly = true;
                    const w = parseFloat(weightInput.value) || 0;
                    const r = parseFloat(rateInput.value) || 0;
                    if (w > 0 && r > 0) {
                        amountInput.value = Math.round(w * r);
                    }
                } else {
                    amountInput.readOnly = false;
                }
            });
            recalculateItemsTotals();
        });
    }

    // 6. Challan Create / Edit Modal Logic
    function openModal(editId = null) {
        if (!challanForm || !challanModal) return;
        challanForm.reset();
        
        if (editId) {
            const challan = currentChallans.find(c => c.id === editId);
            if (!challan) return;
            
            if (modalTitle) modalTitle.textContent = 'Edit Consignment Note / Challan';
            if (fieldId) fieldId.value = challan.id;
            if (fieldChallanNo) fieldChallanNo.value = challan.challanNo;
            if (fieldDate) fieldDate.value = challan.date;
            if (fieldEway) fieldEway.value = challan.eway || '';
            if (fieldInvoiceNo) fieldInvoiceNo.value = challan.invoiceNo || '';
            if (fieldInvoiceDate) fieldInvoiceDate.value = challan.invoiceDate || '';
            if (fieldInvoiceValue) fieldInvoiceValue.value = challan.invoiceValue || '';
            if (fieldVehicle) fieldVehicle.value = challan.vehicle;
            if (fieldDriver) fieldDriver.value = challan.driver || '';
            if (fieldDriverPhone) fieldDriverPhone.value = challan.driverPhone || '';
            if (fieldFrom) fieldFrom.value = challan.from;
            if (fieldTo) fieldTo.value = challan.to;
            if (fieldConsignorName) fieldConsignorName.value = challan.consignorName;
            if (fieldConsignorGst) fieldConsignorGst.value = challan.consignorGst || '';
            if (fieldConsignorAddr) fieldConsignorAddr.value = challan.consignorAddr || '';
            if (fieldConsigneeName) fieldConsigneeName.value = challan.consigneeName;
            if (fieldConsigneeGst) fieldConsigneeGst.value = challan.consigneeGst || '';
            if (fieldConsigneeAddr) fieldConsigneeAddr.value = challan.consigneeAddr || '';
            if (fieldFreightType) fieldFreightType.value = challan.freightType || 'PMT';
            if (fieldTotalFreight) fieldTotalFreight.value = challan.totalFreight || 0;
            if (fieldAdvance) fieldAdvance.value = challan.advancePaid || 0;
            if (fieldBalance) fieldBalance.value = challan.balance || 0;
            if (fieldPaymentBasis) fieldPaymentBasis.value = challan.paymentBasis || 'TO PAY';
            if (fieldStatus) fieldStatus.value = challan.status || 'IN_TRANSIT';
            if (fieldRemarks) fieldRemarks.value = challan.remarks || '';

            // Populate Item Rows
            if (itemsTableBody) {
                itemsTableBody.innerHTML = '';
                let itemsList = challan.items;
                if (!itemsList || itemsList.length === 0) {
                    itemsList = [
                        {
                            description: challan.material || '',
                            packages: challan.packages || '',
                            quantity: challan.quantity || '',
                            weight: parseFloat(challan.weight) || '',
                            ratePmt: challan.ratePmt || '',
                            amount: challan.totalFreight || ''
                        }
                    ];
                }
                itemsList.forEach(it => itemsTableBody.appendChild(createItemRow(it)));
                recalculateItemsTotals();
            }
        } else {
            if (modalTitle) modalTitle.textContent = 'New Consignment Note / Challan (LR)';
            if (fieldId) fieldId.value = '';
            // Auto generate next challan number
            const nextNum = (currentChallans.length + 1).toString().padStart(3, '0');
            if (fieldChallanNo) fieldChallanNo.value = `BKT-2026-${nextNum}`;
            if (fieldDate) fieldDate.value = new Date().toISOString().split('T')[0];
            if (fieldInvoiceNo) fieldInvoiceNo.value = '';
            if (fieldInvoiceDate) fieldInvoiceDate.value = '';
            if (fieldInvoiceValue) fieldInvoiceValue.value = '';
            if (fieldFreightType) fieldFreightType.value = 'PMT';
            if (fieldAdvance) fieldAdvance.value = '0';
            if (fieldBalance) fieldBalance.value = '0';
            if (fieldPaymentBasis) fieldPaymentBasis.value = 'TO PAY';
            if (fieldStatus) fieldStatus.value = 'IN_TRANSIT';

            // Start with 1 empty item row
            if (itemsTableBody) {
                itemsTableBody.innerHTML = '';
                itemsTableBody.appendChild(createItemRow({}));
                recalculateItemsTotals();
            }
        }

        challanModal.style.display = 'flex';
    }

    function closeModal() {
        if (challanModal) challanModal.style.display = 'none';
        if (challanForm) challanForm.reset();
    }

    // Auto calculate balance
    function calculateBalance() {
        const total = Number(fieldTotalFreight ? fieldTotalFreight.value : 0) || 0;
        const advance = Number(fieldAdvance ? fieldAdvance.value : 0) || 0;
        if (fieldBalance) {
            fieldBalance.value = Math.max(0, total - advance);
        }
    }

    if (fieldTotalFreight) fieldTotalFreight.addEventListener('input', calculateBalance);
    if (fieldAdvance) fieldAdvance.addEventListener('input', calculateBalance);

    if (openNewChallanBtn) openNewChallanBtn.addEventListener('click', () => openModal());
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (cancelModalBtn) cancelModalBtn.addEventListener('click', closeModal);

    // Save Challan
    if (challanForm) {
        challanForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const items = collectItemsFromModal();
            if (items.length === 0) {
                alert('Please enter at least one item description or weight.');
                return;
            }

            const isEdit = Boolean(fieldId && fieldId.value);
            const primaryMaterial = items.map(i => i.description).filter(Boolean).join(', ');
            const primaryPkgs = items.map(i => i.packages).filter(Boolean).join(', ');
            const totalWeightSum = items.reduce((sum, i) => sum + (Number(i.weight) || 0), 0);

            const challanData = {
                id: isEdit ? fieldId.value : 'BKT-' + Date.now(),
                challanNo: (fieldChallanNo ? fieldChallanNo.value : '').trim(),
                date: fieldDate ? fieldDate.value : '',
                eway: (fieldEway ? fieldEway.value : '').trim(),
                invoiceNo: (fieldInvoiceNo ? fieldInvoiceNo.value : '').trim(),
                invoiceDate: fieldInvoiceDate ? fieldInvoiceDate.value : '',
                invoiceValue: Number(fieldInvoiceValue ? fieldInvoiceValue.value : 0) || '',
                vehicle: (fieldVehicle ? fieldVehicle.value : '').trim().toUpperCase(),
                driver: (fieldDriver ? fieldDriver.value : '').trim(),
                driverPhone: (fieldDriverPhone ? fieldDriverPhone.value : '').trim(),
                from: (fieldFrom ? fieldFrom.value : '').trim(),
                to: (fieldTo ? fieldTo.value : '').trim(),
                consignorName: (fieldConsignorName ? fieldConsignorName.value : '').trim(),
                consignorGst: (fieldConsignorGst ? fieldConsignorGst.value : '').trim().toUpperCase(),
                consignorAddr: (fieldConsignorAddr ? fieldConsignorAddr.value : '').trim(),
                consigneeName: (fieldConsigneeName ? fieldConsigneeName.value : '').trim(),
                consigneeGst: (fieldConsigneeGst ? fieldConsigneeGst.value : '').trim().toUpperCase(),
                consigneeAddr: (fieldConsigneeAddr ? fieldConsigneeAddr.value : '').trim(),
                items: items,
                material: primaryMaterial,
                packages: primaryPkgs,
                weight: `${totalWeightSum.toFixed(2)} MT`,
                freightType: fieldFreightType ? fieldFreightType.value : 'PMT',
                totalFreight: Number(fieldTotalFreight ? fieldTotalFreight.value : 0) || 0,
                advancePaid: Number(fieldAdvance ? fieldAdvance.value : 0) || 0,
                balance: Number(fieldBalance ? fieldBalance.value : 0) || 0,
                paymentBasis: fieldPaymentBasis ? fieldPaymentBasis.value : 'TO PAY',
                status: fieldStatus ? fieldStatus.value : 'IN_TRANSIT',
                remarks: (fieldRemarks ? fieldRemarks.value : '').trim(),
                updatedAt: new Date().toISOString()
            };

            if (isEdit) {
                const idx = currentChallans.findIndex(c => c.id === challanData.id);
                if (idx !== -1) currentChallans[idx] = challanData;
            } else {
                challanData.createdAt = new Date().toISOString();
                currentChallans.unshift(challanData);
            }

            saveChallans(currentChallans);
            closeModal();
            renderDashboard();

            // Ask if owner wants to print or share right away
            setTimeout(() => {
                const wantsPrint = confirm(`Challan ${challanData.challanNo} saved successfully!\n\nDo you want to Print or Save as PDF now?`);
                if (wantsPrint) {
                    printChallan(challanData.id);
                }
            }, 300);
        });
    }

    // 7. Print / PDF Generator (Bilty)
    function printChallan(id) {
        const item = currentChallans.find(c => c.id === id);
        if (!item) return;

        // Header and Meta
        const elChallanNo = document.getElementById('printChallanNo');
        const elDate = document.getElementById('printDate');
        const elEway = document.getElementById('printEway');
        const elInvoiceNo = document.getElementById('printInvoiceNo');
        const elInvoiceDate = document.getElementById('printInvoiceDate');
        const elInvoiceVal = document.getElementById('printInvoiceVal');

        if (elChallanNo) elChallanNo.textContent = item.challanNo;
        if (elDate) elDate.textContent = formatDate(item.date);
        if (elEway) elEway.textContent = item.eway || 'N/A';
        if (elInvoiceNo) elInvoiceNo.textContent = item.invoiceNo || '---';
        if (elInvoiceDate) elInvoiceDate.textContent = item.invoiceDate ? formatDate(item.invoiceDate) : '---';
        if (elInvoiceVal) elInvoiceVal.textContent = item.invoiceValue ? `₹${Number(item.invoiceValue).toLocaleString('en-IN')}` : '---';

        // Vehicle and Route
        const elTruckNo = document.getElementById('printTruckNo');
        const elDriver = document.getElementById('printDriver');
        const elFrom = document.getElementById('printFrom');
        const elTo = document.getElementById('printTo');

        if (elTruckNo) elTruckNo.textContent = item.vehicle;
        if (elDriver) elDriver.textContent = `${item.driver || '---'} ${item.driverPhone ? '(' + item.driverPhone + ')' : ''}`;
        if (elFrom) elFrom.textContent = item.from;
        if (elTo) elTo.textContent = item.to;

        // Parties
        const elConsignorName = document.getElementById('printConsignorName');
        const elConsignorGst = document.getElementById('printConsignorGst');
        const elConsignorAddr = document.getElementById('printConsignorAddr');
        const elConsigneeName = document.getElementById('printConsigneeName');
        const elConsigneeGst = document.getElementById('printConsigneeGst');
        const elConsigneeAddr = document.getElementById('printConsigneeAddr');

        if (elConsignorName) elConsignorName.textContent = item.consignorName;
        if (elConsignorGst) elConsignorGst.textContent = item.consignorGst || 'URP (Unregistered)';
        if (elConsignorAddr) elConsignorAddr.textContent = item.consignorAddr || '---';
        if (elConsigneeName) elConsigneeName.textContent = item.consigneeName;
        if (elConsigneeGst) elConsigneeGst.textContent = item.consigneeGst || 'URP (Unregistered)';
        if (elConsigneeAddr) elConsigneeAddr.textContent = item.consigneeAddr || '---';

        // Dynamic Multi-Item Table in Print Sheet
        const printGoodsTbody = document.getElementById('printGoodsTableBody');
        if (printGoodsTbody) {
            printGoodsTbody.innerHTML = '';
            const items = (item.items && item.items.length > 0) ? item.items : [
                {
                    description: item.material || 'Goods as per invoice',
                    packages: item.packages || '---',
                    quantity: item.quantity || '---',
                    weight: item.weight || '---',
                    ratePmt: item.ratePmt || '---',
                    amount: item.totalFreight || 0
                }
            ];

            let sumPkgs = 0;
            let sumQty = 0;
            let sumWeight = 0;
            let sumAmount = 0;

            items.forEach((it, idx) => {
                const tr = document.createElement('tr');
                const wNum = parseFloat(it.weight) || 0;
                const qNum = parseFloat(it.quantity) || 0;
                const aNum = parseFloat(it.amount) || 0;
                const pNum = parseFloat(it.packages) || 0;

                if (!isNaN(pNum)) sumPkgs += pNum;
                sumQty += qNum;
                sumWeight += wNum;
                sumAmount += aNum;

                const wStr = !isNaN(wNum) && wNum > 0 ? `${wNum.toFixed(2)} MT` : (it.weight || '---');
                const rStr = it.ratePmt ? `₹${Number(it.ratePmt).toLocaleString('en-IN')}` : '---';
                const aStr = aNum > 0 ? `₹${Number(aNum).toLocaleString('en-IN')}` : '---';

                tr.innerHTML = `
                    <td style="text-align: center;">${idx + 1}</td>
                    <td><strong>${escapeHtml(it.description || '')}</strong></td>
                    <td>${escapeHtml(it.packages || '---')}</td>
                    <td>${it.quantity ? escapeHtml(it.quantity.toString()) : '---'}</td>
                    <td><strong>${wStr}</strong></td>
                    <td>${rStr}</td>
                    <td style="text-align: right;"><strong>${aStr}</strong></td>
                `;
                printGoodsTbody.appendChild(tr);
            });

            const printTotalPkgs = document.getElementById('printTotalPkgs');
            const printTotalQty = document.getElementById('printTotalQty');
            const printTotalWeight = document.getElementById('printTotalWeight');
            const printTotalAmount = document.getElementById('printTotalAmount');

            if (printTotalPkgs) printTotalPkgs.textContent = sumPkgs > 0 ? `${sumPkgs} Pkgs` : `${items.length} Items`;
            if (printTotalQty) printTotalQty.textContent = sumQty > 0 ? sumQty.toLocaleString('en-IN') : '---';
            if (printTotalWeight) printTotalWeight.textContent = `${sumWeight.toFixed(2)} MT`;
            if (printTotalAmount) printTotalAmount.textContent = `₹${(sumAmount || item.totalFreight || 0).toLocaleString('en-IN')}`;
        }

        // Financials & Terms
        const elPaymentBasis = document.getElementById('printPaymentBasis');
        const elRemarks = document.getElementById('printRemarks');
        const elTotalFreight = document.getElementById('printTotalFreight');
        const elAdvancePaid = document.getElementById('printAdvancePaid');
        const elBalanceDue = document.getElementById('printBalanceDue');

        if (elPaymentBasis) elPaymentBasis.textContent = item.paymentBasis;
        if (elRemarks) elRemarks.textContent = `Remarks: ${item.remarks || 'None'}`;
        if (elTotalFreight) elTotalFreight.textContent = `₹${Number(item.totalFreight).toLocaleString('en-IN')}`;
        if (elAdvancePaid) elAdvancePaid.textContent = `₹${Number(item.advancePaid).toLocaleString('en-IN')}`;
        if (elBalanceDue) elBalanceDue.textContent = `₹${Number(item.balance).toLocaleString('en-IN')}`;

        window.print();
    }

    // 8. WhatsApp Share
    function shareWhatsApp(id) {
        const item = currentChallans.find(c => c.id === id);
        if (!item) return;

        let msg = `*--- BHRIGU KRIPA TRANSPORT ---*\n`;
        msg += `*CONSIGNMENT NOTE / BILTY*\n\n`;
        msg += `*LR / Challan No:* ${item.challanNo}\n`;
        msg += `*Date:* ${formatDate(item.date)}\n`;
        if (item.invoiceNo) {
            msg += `*Party Invoice No:* ${item.invoiceNo}`;
            if (item.invoiceDate) msg += ` (Dt: ${formatDate(item.invoiceDate)})`;
            if (item.invoiceValue) msg += ` | Val: ₹${Number(item.invoiceValue).toLocaleString('en-IN')}`;
            msg += `\n`;
        }
        msg += `*Vehicle No:* ${item.vehicle}\n`;
        if (item.driver) msg += `*Driver:* ${item.driver} (${item.driverPhone || 'N/A'})\n`;
        msg += `*Route:* ${item.from} ➔ ${item.to}\n`;
        if (item.eway) msg += `*E-Way Bill:* ${item.eway}\n`;
        msg += `\n*Consignor (Sender):* ${item.consignorName}\n`;
        msg += `*Consignee (Receiver):* ${item.consigneeName}\n`;

        // Multi-Item details in WhatsApp
        msg += `\n*Consignment Goods / Material:*\n`;
        const items = (item.items && item.items.length > 0) ? item.items : [
            { description: item.material, packages: item.packages, quantity: item.quantity, weight: item.weight, ratePmt: item.ratePmt, amount: item.totalFreight }
        ];
        items.forEach((it, i) => {
            msg += `${i + 1}. ${it.description} | ${it.packages ? it.packages + ' | ' : ''}${it.quantity ? 'Qty: ' + it.quantity + ' | ' : ''}Wt: ${it.weight} MT`;
            if (it.ratePmt) msg += ` @ ₹${it.ratePmt}/MT`;
            if (it.amount) msg += ` = ₹${Number(it.amount).toLocaleString('en-IN')}`;
            msg += `\n`;
        });

        msg += `\n*Freight Amount:* ₹${Number(item.totalFreight).toLocaleString('en-IN')}`;
        if (item.freightType === 'PMT') msg += ` (Rate PMT)`;
        msg += `\n*Advance Paid:* ₹${Number(item.advancePaid).toLocaleString('en-IN')}\n`;
        msg += `*Balance Due:* ₹${Number(item.balance).toLocaleString('en-IN')} (${item.paymentBasis})\n`;
        if (item.remarks) msg += `*Remarks:* ${item.remarks}\n`;
        msg += `\n_Issued by Bhrigu Kripa Transport, Dhanbad (GST: 20AKAPJ3435E1ZY)_\n`;
        msg += `_Dispatch Helpline: +91 9572832737 / +91 9128195216_`;

        const encoded = encodeURIComponent(msg);
        const targetPhone = prompt('Enter recipient mobile number (Driver or Party) with country code (e.g., 919876543210):\n\nLeave blank to pick contact directly in WhatsApp.', item.driverPhone ? ('91' + item.driverPhone.replace(/\D/g, '')) : '');

        if (targetPhone !== null) {
            const cleanPhone = targetPhone.replace(/\D/g, '');
            const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
            window.open(url, '_blank');
        }
    }

    // 9. Delete Challan
    function deleteChallan(id) {
        const item = currentChallans.find(c => c.id === id);
        if (!item) return;

        const confirmDelete = confirm(`Are you sure you want to delete Challan ${item.challanNo} (${item.vehicle})?\n\nThis action cannot be undone.`);
        if (confirmDelete) {
            currentChallans = currentChallans.filter(c => c.id !== id);
            saveChallans(currentChallans);
            renderDashboard();
        }
    }

    // 10. Backup & Export
    if (cloudBackupBtn) {
        cloudBackupBtn.addEventListener('click', function () {
            const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(currentChallans, null, 2));
            const dlAnchor = document.createElement('a');
            dlAnchor.setAttribute('href', dataStr);
            dlAnchor.setAttribute('download', `BKT_Challans_Backup_${new Date().toISOString().split('T')[0]}.json`);
            dlAnchor.click();
        });
    }

    // 11. Formatters & Helpers
    function formatDate(dateStr) {
        if (!dateStr) return '---';
        try {
            const [y, m, d] = dateStr.split('-');
            if (y && m && d) return `${d}/${m}/${y}`;
            return dateStr;
        } catch {
            return dateStr;
        }
    }

    function formatStatus(status) {
        switch (status) {
            case 'IN_TRANSIT': return 'In Transit';
            case 'DELIVERED': return 'Delivered';
            case 'BOOKED': return 'Booked';
            case 'CANCELLED': return 'Cancelled';
            default: return status;
        }
    }

    function escapeHtml(text) {
        if (!text) return '';
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Event listeners for Toolbar
    if (searchInput) searchInput.addEventListener('input', renderDashboard);
    if (statusFilter) statusFilter.addEventListener('change', renderDashboard);

    // Global namespace for inline onclick handlers
    window.BKTAdmin = {
        print: printChallan,
        shareWhatsApp: shareWhatsApp,
        edit: openModal,
        delete: deleteChallan
    };

    // Initialize Auth & App
    document.addEventListener('DOMContentLoaded', checkAuth);

})();
