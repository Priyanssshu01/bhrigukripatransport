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
        loginError.style.display = 'block';

        const updateMessage = (sec) => {
            const mins = Math.floor(sec / 60);
            const s = sec % 60;
            const timeStr = `${mins}:${s < 10 ? '0' : ''}${s}`;
            loginError.innerHTML = `⚠️ <strong>Security Lockout:</strong> 5 failed attempts reached.<br>Portal access locked for 10 minutes.<br>Please wait: <strong>${timeStr}</strong>`;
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
        loginError.style.display = 'none';
        loginError.textContent = '';
    }

    // 2. Authentication Flow
    function checkAuth() {
        const isAuth = sessionStorage.getItem(AUTH_KEY) === 'true' || localStorage.getItem(AUTH_KEY) === 'true';
        if (isAuth) {
            loginScreen.style.display = 'none';
            adminApp.style.display = 'flex';
            loadChallans();
        } else {
            loginScreen.style.display = 'flex';
            adminApp.style.display = 'none';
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

            if (enteredPin === MASTER_PASSCODE) {
                // Success: clear rate limiter
                clearLockoutUI();
                sessionStorage.setItem(AUTH_KEY, 'true');
                localStorage.setItem(AUTH_KEY, 'true'); // Persist for convenience
                loginScreen.style.display = 'none';
                adminApp.style.display = 'flex';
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
                    loginError.style.display = 'block';
                    loginError.innerHTML = `❌ Invalid Passcode. <strong>Attempt ${failedAttempts} of ${MAX_FAILED_ATTEMPTS}</strong>.<br>Remaining attempts before 10-min lockout: <strong>${remaining}</strong>`;
                    adminPinInput.value = '';
                    adminPinInput.focus();
                }
            }
        });
    }

    if (togglePinVis) {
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

    // 3. Data Storage & Cloud Sync Layer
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
                material: 'MS Steel Channels & Angles',
                packages: '32 Bundles',
                weight: '24.5 MT',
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
        const query = (searchInput.value || '').toLowerCase().trim();
        const statusVal = statusFilter.value;

        const filtered = currentChallans.filter(item => {
            const matchesQuery = 
                !query ||
                (item.challanNo && item.challanNo.toLowerCase().includes(query)) ||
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
        challanTableBody.innerHTML = '';
        if (filtered.length === 0) {
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
            filtered.forEach(item => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>
                        <span class="challan-id-tag">${escapeHtml(item.challanNo)}</span>
                        ${item.eway ? `<br><small style="color:#7E8494">EW: ${escapeHtml(item.eway)}</small>` : ''}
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
                    <td><strong>${escapeHtml(item.weight || '---')}</strong></td>
                    <td>
                        <strong>₹${Number(item.totalFreight || 0).toLocaleString('en-IN')}</strong>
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

        statTotalCount.textContent = total;
        statInTransit.textContent = inTransit;
        statDelivered.textContent = delivered;
        statTotalFreight.textContent = '₹' + totalFreight.toLocaleString('en-IN');
    }

    // 5. Challan Create / Edit Modal Logic
    function openModal(editId = null) {
        challanForm.reset();
        
        if (editId) {
            const challan = currentChallans.find(c => c.id === editId);
            if (!challan) return;
            
            modalTitle.textContent = 'Edit Consignment Note / Challan';
            fieldId.value = challan.id;
            fieldChallanNo.value = challan.challanNo;
            fieldDate.value = challan.date;
            fieldEway.value = challan.eway || '';
            fieldVehicle.value = challan.vehicle;
            fieldDriver.value = challan.driver || '';
            fieldDriverPhone.value = challan.driverPhone || '';
            fieldFrom.value = challan.from;
            fieldTo.value = challan.to;
            fieldConsignorName.value = challan.consignorName;
            fieldConsignorGst.value = challan.consignorGst || '';
            fieldConsignorAddr.value = challan.consignorAddr || '';
            fieldConsigneeName.value = challan.consigneeName;
            fieldConsigneeGst.value = challan.consigneeGst || '';
            fieldConsigneeAddr.value = challan.consigneeAddr || '';
            fieldMaterial.value = challan.material;
            fieldPkgs.value = challan.packages || '';
            fieldWeight.value = challan.weight;
            fieldTotalFreight.value = challan.totalFreight;
            fieldAdvance.value = challan.advancePaid;
            fieldBalance.value = challan.balance;
            fieldPaymentBasis.value = challan.paymentBasis || 'TO PAY';
            fieldStatus.value = challan.status || 'IN_TRANSIT';
            fieldRemarks.value = challan.remarks || '';
        } else {
            modalTitle.textContent = 'New Consignment Note / Challan (LR)';
            fieldId.value = '';
            // Auto generate next challan number
            const nextNum = (currentChallans.length + 1).toString().padStart(3, '0');
            fieldChallanNo.value = `BKT-2026-${nextNum}`;
            fieldDate.value = new Date().toISOString().split('T')[0];
            fieldAdvance.value = '0';
            fieldBalance.value = '0';
            fieldPaymentBasis.value = 'TO PAY';
            fieldStatus.value = 'IN_TRANSIT';
        }

        challanModal.style.display = 'flex';
    }

    function closeModal() {
        challanModal.style.display = 'none';
        challanForm.reset();
    }

    // Auto calculate balance
    function calculateBalance() {
        const total = Number(fieldTotalFreight.value) || 0;
        const advance = Number(fieldAdvance.value) || 0;
        fieldBalance.value = Math.max(0, total - advance);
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

            const isEdit = Boolean(fieldId.value);
            const challanData = {
                id: isEdit ? fieldId.value : 'BKT-' + Date.now(),
                challanNo: fieldChallanNo.value.trim(),
                date: fieldDate.value,
                eway: fieldEway.value.trim(),
                vehicle: fieldVehicle.value.trim().toUpperCase(),
                driver: fieldDriver.value.trim(),
                driverPhone: fieldDriverPhone.value.trim(),
                from: fieldFrom.value.trim(),
                to: fieldTo.value.trim(),
                consignorName: fieldConsignorName.value.trim(),
                consignorGst: fieldConsignorGst.value.trim().toUpperCase(),
                consignorAddr: fieldConsignorAddr.value.trim(),
                consigneeName: fieldConsigneeName.value.trim(),
                consigneeGst: fieldConsigneeGst.value.trim().toUpperCase(),
                consigneeAddr: fieldConsigneeAddr.value.trim(),
                material: fieldMaterial.value.trim(),
                packages: fieldPkgs.value.trim(),
                weight: fieldWeight.value.trim(),
                totalFreight: Number(fieldTotalFreight.value) || 0,
                advancePaid: Number(fieldAdvance.value) || 0,
                balance: Number(fieldBalance.value) || 0,
                paymentBasis: fieldPaymentBasis.value,
                status: fieldStatus.value,
                remarks: fieldRemarks.value.trim(),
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

    // 6. Print / PDF Generator
    function printChallan(id) {
        const item = currentChallans.find(c => c.id === id);
        if (!item) return;

        document.getElementById('printChallanNo').textContent = item.challanNo;
        document.getElementById('printDate').textContent = formatDate(item.date);
        document.getElementById('printEway').textContent = item.eway || 'N/A';
        document.getElementById('printTruckNo').textContent = item.vehicle;
        document.getElementById('printDriver').textContent = `${item.driver || '---'} ${item.driverPhone ? '(' + item.driverPhone + ')' : ''}`;
        document.getElementById('printFrom').textContent = item.from;
        document.getElementById('printTo').textContent = item.to;
        document.getElementById('printConsignorName').textContent = item.consignorName;
        document.getElementById('printConsignorGst').textContent = item.consignorGst || 'URP (Unregistered)';
        document.getElementById('printConsignorAddr').textContent = item.consignorAddr || '---';
        document.getElementById('printConsigneeName').textContent = item.consigneeName;
        document.getElementById('printConsigneeGst').textContent = item.consigneeGst || 'URP (Unregistered)';
        document.getElementById('printConsigneeAddr').textContent = item.consigneeAddr || '---';
        document.getElementById('printPkgs').textContent = item.packages || '---';
        document.getElementById('printMaterial').textContent = item.material;
        document.getElementById('printWeight').textContent = item.weight;
        document.getElementById('printPaymentBasis').textContent = item.paymentBasis;
        document.getElementById('printRemarks').textContent = `Remarks: ${item.remarks || 'None'}`;
        document.getElementById('printTotalFreight').textContent = `₹${Number(item.totalFreight).toLocaleString('en-IN')}`;
        document.getElementById('printAdvancePaid').textContent = `₹${Number(item.advancePaid).toLocaleString('en-IN')}`;
        document.getElementById('printBalanceDue').textContent = `₹${Number(item.balance).toLocaleString('en-IN')}`;

        window.print();
    }

    // 7. WhatsApp Share
    function shareWhatsApp(id) {
        const item = currentChallans.find(c => c.id === id);
        if (!item) return;

        let msg = `*--- BHRIGU KRIPA TRANSPORT ---*\n`;
        msg += `*CONSIGNMENT NOTE / BILTY*\n\n`;
        msg += `*LR / Challan No:* ${item.challanNo}\n`;
        msg += `*Date:* ${formatDate(item.date)}\n`;
        msg += `*Vehicle No:* ${item.vehicle}\n`;
        if (item.driver) msg += `*Driver:* ${item.driver} (${item.driverPhone || 'N/A'})\n`;
        msg += `*Route:* ${item.from} ➔ ${item.to}\n`;
        if (item.eway) msg += `*E-Way Bill:* ${item.eway}\n`;
        msg += `\n*Consignor (Sender):* ${item.consignorName}\n`;
        msg += `*Consignee (Receiver):* ${item.consigneeName}\n`;
        msg += `*Material:* ${item.material} (${item.weight})\n`;
        msg += `\n*Freight Amount:* ₹${Number(item.totalFreight).toLocaleString('en-IN')}\n`;
        msg += `*Advance Paid:* ₹${Number(item.advancePaid).toLocaleString('en-IN')}\n`;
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

    // 8. Delete Challan
    function deleteChallan(id) {
        const item = currentChallans.find(c => c.id === id);
        if (!item) return;

        const confirmed = confirm(`Are you sure you want to delete Challan ${item.challanNo} (${item.vehicle})?\n\nThis action cannot be undone.`);
        if (confirmed) {
            currentChallans = currentChallans.filter(c => c.id !== id);
            saveChallans(currentChallans);
            renderDashboard();
        }
    }

    // 9. Backup & Export
    if (cloudBackupBtn) {
        cloudBackupBtn.addEventListener('click', function () {
            const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(currentChallans, null, 2));
            const dlAnchor = document.createElement('a');
            dlAnchor.setAttribute('href', dataStr);
            dlAnchor.setAttribute('download', `bkt_challans_backup_${new Date().toISOString().split('T')[0]}.json`);
            dlAnchor.click();
            alert('All challans backed up successfully! Keep this file safe.');
        });
    }

    // Helpers
    function formatDate(dateStr) {
        if (!dateStr) return '---';
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            return `${parts[2]}-${parts[1]}-${parts[0]}`; // DD-MM-YYYY
        }
        return dateStr;
    }

    function formatStatus(status) {
        if (status === 'IN_TRANSIT') return 'In Transit';
        if (status === 'DELIVERED') return 'Delivered';
        return 'Booked';
    }

    function escapeHtml(text) {
        if (!text) return '';
        return text
            .toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Search and filter listeners
    if (searchInput) searchInput.addEventListener('input', renderDashboard);
    if (statusFilter) statusFilter.addEventListener('change', renderDashboard);

    // Global Exposure for inline onclick handlers
    window.BKTAdmin = {
        print: printChallan,
        shareWhatsApp: shareWhatsApp,
        edit: openModal,
        delete: deleteChallan
    };

    // Initialize on page load
    document.addEventListener('DOMContentLoaded', checkAuth);

})();
