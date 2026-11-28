# Bhrigu Kripa Transport - Freight Settlement Memo System
## Current State Technical Summary & Baseline Specification

**Date:** 2026-11-28  
**Baseline Version:** 1.0.0 / Pre-update  
**Application Type:** Single Page Application (HTML5 / Vanilla JavaScript / CSS3) with Optional Cloud Sync

---

### 1. Complete Project File Directory

| File / Folder Path | Type | Purpose & Responsibility |
| :--- | :--- | :--- |
| `index.html` | HTML | Main application entry point; 2-column layout (Left: Form Entry, Right: Live A4 Landscape 3-copy preview); Top nav bar, Challan Counter pill, Modals (Single copy print, Mark manual pad number), and Toast notifications. |
| `history.html` | HTML | Document search & records portal; Stats counter cards (Total bilties, Total freight ₹, Advance paid ₹, Pending balance ₹); Filter cluster (search keyword, date range); Export to CSV (Excel); View/Edit/Duplicate/Delete/Reprint actions. |
| `settings.html` | HTML | Administrative configuration center: Company profile, GSTIN, phone numbers, addresses, IndusInd bank details, Starting challan counter, Skipped pad numbers table, Cloud Sync database configuration, Backup & Restore JSON. |
| `css/style.css` | CSS | Complete UI styles, responsive mobile/desktop layout, typography, form controls, modern buttons, navigation header, status pills, toast popups, and preview scaling. |
| `css/print.css` | CSS | Strict A4 landscape `@page` definition (297mm × 210mm, 8mm margin); Complete UI suppression (`.no-print`, `nav`, `header`, buttons); Exact page pagination (`page-break-after: always; break-after: avoid` on last page); Zero-overflow 0.75px inner borders. |
| `js/config.js` | JS | Global master constants: `DEFAULT_CONFIG` containing official company details, head & branch addresses, phones, GSTIN, bank account, terms and conditions, 3-copy definitions, and `getConfig()` / `saveConfig()`. |
| `js/storage.js` | JS | Data persistence engine managing LocalStorage keys (`bkt_bilties`, `bkt_skipped_numbers`, `bkt_parties`, `bkt_vehicles`, `bkt_settings`); Challan numbering calculation (`getNextChallanNumber()`), collision detection, autocomplete indexing, backup/restore JSON logic, and backup reminder threshold. |
| `js/app.js` | JS | Main screen controller: Form input handling, 2-way data binding, dynamic item rows, live preview HTML generation (`generateSingleCopyHTML`), print orchestration (Print All 3 Copies, Print Single Copy, Print Test Page), and PDF generation. |
| `js/history.js` | JS | History screen controller: Filtering, table rendering, action buttons (edit, duplicate, delete with confirmation, reprint), and CSV table exporter. |
| `js/settings.js` | JS | Settings screen controller: Form bindings for company profile, logo resolution checker, counter setting, skipped numbers management, JSON backup export/restore, and Cloud sync save/disconnect. |
| `js/auth.js` | JS | Master Security PIN Authentication (`0142`): Intercepts page load with full-screen security lock overlay, session storage authentication, auto-focus, wrong-PIN shake animation, and navigation Lock button. |
| `js/cloud-sync.js` | JS | Google Firebase Realtime Database bidirectional sync engine: Real-time listener on `memos`, `parties`, and `vehicles`; pushes new bilties immediately to prevent multi-device duplicate challan issuance. |
| `js/number-to-words.js` | JS | Utility function translating freight amount in figures (e.g. 45000) into formal Indian English currency words ("Rupees Forty Five Thousand Only"). |
| `assets/logo.png` | Image | Official Maharishi Bhrigu company emblem used on memo headers. |
| `assets/truck.png` | Image | Center transport truck illustration used in footer vehicle details grid. |
| `backup_clean_start.json` | JSON | Initial reference clean-state backup file containing empty history and starting counter at 101. |
| `README.md` | Doc | Operator user guide covering startup, memo creation, printing instructions, history management, and backup instructions. |

---

### 2. All Form Fields (Memo Entry Screen - `index.html`)

| Section | Field ID | Field Name | Type | Required | Default / Autocomplete |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Challan & Route** | `field-challan-no` | Challan No. | Number | Yes | Auto-calculated (`getNextChallanNumber()`); Read-only locked by default, unlocked via "Change Number". |
| | `field-date` | Date | Date | Yes | Defaults to current date (`YYYY-MM-DD`). |
| | `field-from` | FROM (Origin) | Text | Yes | Suggestion list: Dhanbad, Govindpur, Ranchi, etc. |
| | `field-to` | TO (Destination) | Text | Yes | Suggestion list: Kolkata, Patna, Ranchi, Asansol, etc. |
| **2. Parties** | `field-consignor` | Name of Consignor | Text | Yes | Autocomplete from saved parties; auto-fills address and GSTIN. |
| | `field-consignee` | Name of Consignee | Text | No | Autocomplete from saved parties. |
| | `field-address` | Delivery Address | Text | No | Complete destination / unloading address. |
| | `field-party-gstin` | Party GSTIN | Text | No | 15-character uppercase string (empty by default). |
| **3. Goods & Freight** | `field-one-truck-load`| Main Commodity | Text | No | "One Truck Load" commodity description. |
| | Dynamic Extra Rows | Item Rows | Text | No | Added dynamically via "+ Add Item Row". |
| | `field-shortage` | Shortage Clause | Select | Yes | Default: `"upto 300 / 200 / 100 Kgs. not disputable"`. |
| | `field-octroi` | Octroi Value / Note | Text | No | If empty, prints handwriting dotted underline. |
| | `field-advance` | Advance Paid (₹) | Number | No | Advance amount paid in cash or online. |
| | `field-guarantee-charge`| Guarantee Charge (₹)| Number | No | Guarantee fee (if applicable). |
| | `field-freight` | Freight Amount (₹) | Number | No | Total agreed freight amount. Auto-converts to words. |
| | `field-actual-weight`| Actual Weight | Text | No | Weight (e.g. `24.500 MT` or `500 Bags`). |
| | `field-payment-type` | Payment Type | Select | Yes | Options: `"TO PAY"` (default), `"PAID"`, `"TO BE BILLED"`. |
| | `field-risk` | Risk | Text | Yes | Default: `"OWNER'S RISK"`. |
| **4. Truck & Owner** | `field-truck-no` | Truck No. | Text | Yes | Uppercase (e.g. `JH10AN1234`), autocomplete from saved vehicles. |
| | `field-owner-name` | Owner's Name | Text | No | Truck owner name. |
| | `field-owner-address` | Owner's Address | Text | No | Truck owner address/city. |
| | `field-owner-phone` | Owner's Phone | Tel | No | 10-digit mobile number. |
| **5. Driver Details**| `field-driver-name` | Driver's Name | Text | No | Driver full name. |
| | `field-driver-license`| Driver's License | Text | No | License number (uppercase). |
| | `field-driver-address`| Driver's Address | Text | No | Driver village/city address. |

---

### 3. Copies, Labels & Color Tints

Every Freight Settlement Memo generates exactly **3 official copies**:

1. **Copy 1: Transporter / Office Copy**
   - **Label Banner:** `TRANSPORTER / OFFICE COPY`
   - **Tint Class:** `copy-transporter`
   - **Background Tint:** `#fff1f2` (Light Pastel Pink / Office standard)
2. **Copy 2: Driver / Vehicle Copy**
   - **Label Banner:** `DRIVER / VEHICLE COPY`
   - **Tint Class:** `copy-driver`
   - **Background Tint:** `#fefce8` (Pastel Yellow / Fleet copy)
3. **Copy 3: Consignor Copy**
   - **Label Banner:** `CONSIGNOR COPY`
   - **Tint Class:** `copy-consignor`
   - **Background Tint:** `#f0f9ff` (Soft Ice Blue / Customer copy)

---

### 4. Settings Configuration & Current Values

| Setting Item | Element ID | Stored In | Current Default / Value |
| :--- | :--- | :--- | :--- |
| **Company Name** | `cfg-company-name` | `bkt_settings.companyName` | `"Bhrigu Kripa Transport"` |
| **Memo Title** | `cfg-memo-title` | `bkt_settings.memoTitle` | `"FREIGHT SETTLEMENT MEMO"` |
| **Tagline 1** | `cfg-tagline-1` | `bkt_settings.taglines[0]` | `"All Subject to Dhanbad Jurisdiction"` |
| **Tagline 2** | `cfg-tagline-2` | `bkt_settings.taglines[1]` | `"TRANSPORT CONTRACTOR & COMMISSION AGENT"` |
| **Tagline 3** | `cfg-tagline-3` | `bkt_settings.taglines[2]` | `"ALL INDIA SERVICE AVAILABLE"` |
| **Head Office Address**| `cfg-head-office` | `bkt_settings.headOffice` | `"At- Khilkanali, P.O.- Bhitia, Govindpur, Dhanbad - 828109"` |
| **Branch Office Address**| `cfg-branch-office` | `bkt_settings.branchOffice`| `"G.T.Road, Kowabandh, Govindpur-828109, Dhanbad (Jharkhand)"` |
| **Company GSTIN** | `cfg-gstin` | `bkt_settings.gstin` | `"20AKAPJ3435E1ZY"` |
| **Contact Phones** | `cfg-phones` | `bkt_settings.phones` | `["9576195216", "9572832737", "9128195216"]` |
| **Company Email** | `cfg-email` | `bkt_settings.email` | `"bhrigukripatransport.india@gmail.com"` |
| **Company Website** | `cfg-website` | `bkt_settings.website` | `"https://bhrigukripatransport.com/"` |
| **Bank Box Content** | `cfg-bank-details`| `bkt_settings.bankDetails` | `"A/c No: 201003618876 \| IFSC: INDB0000873 \| Bank: IndusInd Bank \| Branch: Govindpur"` |
| **Highlight Bank Box**| `cfg-highlight-bank-box`| `bkt_settings.highlightBankBox` | `true` (Vibrant yellow background `#FFEB3B`) |
| **Logo Image** | `cfg-logo-preview`| `bkt_settings.logoPath` | `"assets/logo.png"` |
| **Logo Print Mode** | `cfg-logo-print-mode` | `bkt_settings.logoPrintMode`| `"color"` (`"color"` or `"bw"`) |
| **Starting Challan** | `cfg-starting-challan`| `bkt_settings.startingChallanNo` | `101` |
| **Skipped Numbers** | Table | `bkt_skipped_numbers` | `[]` (Array of `{ number, date, reason }`) |
| **Firebase DB URL** | `cloud-db-url` | `bkt_cloud_config.databaseURL` | `""` (Configured by user for multi-device sync) |

---

### 5. Storage Architecture (Defaults vs LocalStorage Keys)

The application stores all data purely in client-side storage unless Firebase sync is configured:

| LocalStorage Key | Type | Description |
| :--- | :--- | :--- |
| `bkt_settings` | JSON Object | User overrides for company profile and settings. Falls back to `DEFAULT_CONFIG` in `config.js` if key is absent. |
| `bkt_bilties` | JSON Array | Array of all saved Bilty records. |
| `bkt_skipped_numbers`| JSON Array | Manually skipped Challan numbers (e.g. used on physical paper pad). |
| `bkt_skipped_lr_numbers`| JSON Array| Manually skipped CN numbers for Lorry Receipts. |
| `bkt_parties` | JSON Array | Autocomplete directory of consignors & consignees `{ name, address, gstin }`. |
| `bkt_vehicles` | JSON Array | Autocomplete directory of trucks `{ truckNo, ownerName, ownerAddress, ownerPhone, driverName, driverLicense, driverAddress }`. |
| `bkt_cloud_config` | JSON Object | Firebase real-time database credentials & status. |
| `bkt_last_backup_time`| String (Timestamp)| Epoch timestamp of the last JSON backup downloaded. |
| `bkt_last_backup_count`| String (Number) | Total count of bilties when last backup was taken. |
| `bkt_session_auth` | SessionStorage | Authentication token set to `"true"` when user enters PIN `0142`. Clears when browser tab closes. |

---

### 6. Challan Numbering Mechanics

- **First Bilty:** Number `101` (numbers 1-100 were issued on physical paper pads).
- **Auto-Calculation Formula:**
  $$\text{Next Number} = \max\left(\text{startingChallanNo} - 1, \; \max(\text{all saved Challan numbers}), \; \max(\text{all skipped numbers})\right) + 1$$
- **Safety Locking:** The Challan input is read-only by default. Clicking **"Change Number"** prompts an explicit confirmation warning before allowing manual edits.
- **Duplicate Prevention:** On save, `saveBilty()` verifies whether the entered number already exists in saved bilties. If so, an exception is thrown, preventing any overwrite or duplicate issuance.
- **Physical Pad Skip:** The **"Mark Manual Pad / CN No."** tool allows recording an offline paper number with a reason, immediately advancing the software counter past it.

---

### 7. Printed Memo Layout & Typography

When printed or viewed in live preview, each copy renders inside a **single outer border**:
- **Outer Border:** `1.5px solid #1e293b`, `2px` rounded corners, `4mm` inside page margin.
- **Inner Lines:** `0.75px solid #334155`.
- **Company Name:** Bold Serif typography (`Georgia, "Times New Roman", serif`), `font-size: 21px`, `letter-spacing: 0.5px`.
- **All Body & Field Values:** Clean Sans-serif (`system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`), solid black `#000` text for maximum legibility.
- **Bank Box:** Formatted into 4 dedicated rows in the header:
  - `A/c No: 201003618876`
  - `IFSC: INDB0000873`
  - `Bank: IndusInd Bank`
  - `Branch: Govindpur`
- **Octroi Row:** Label is strictly `"Octroi will be paid by the consignee :"` followed by value or dotted handwriting line.
- **Standard Terms & Conditions:**
  1. *We shall not be responsible for the intimation regarding non delivery of materials after 30 days.*
  2. *Company or Lorry Driver and Owner is not responsible for leakage, breakage and damage of goods.*
  3. *During after challan is signed till the delivery of goods in satisfactory condition the total risk, what ever will be on truck owner and his driver after challan is signed by any of them.*

---

### 8. Print & Test Page Behavior

- **Page Constraints:** Exactly A4 Landscape (`297mm × 210mm`), margins `8mm`.
- **Page Break Rule:** `.bilty-page { page-break-after: always; break-after: page; }`, `:last-child { page-break-after: avoid; break-after: avoid; }`.
- **Print All 3 Copies:** Prints 3 consecutive pages in one job (Page 1 Pink, Page 2 Yellow, Page 3 Blue). No extra 4th blank page.
- **Print Single Copy:** Modal allows printing only 1 specific copy on a single sheet.
- **Print Test Page:**
  - Challan Number displays as `"TEST"`.
  - Real company details are printed; dummy values are used only for party and truck fields.
  - Test Stamp appears in the top-right corner inside the outer border: `"TEST SAMPLE • NOT FOR DISPATCH"` in dark gray.
  - The real Challan counter is NOT advanced and no record is saved.

---

### 9. Backup & Restore Behavior

- **Manual Export:** "Backup Now" button downloads a timestamped JSON file containing settings, bilties, skipped numbers, parties, and vehicles.
- **Tracking:** Stores `bkt_last_backup_time` and `bkt_last_backup_count`.
- **Proactive Reminder:** An alert banner displays if more than 7 days have elapsed since the last backup OR if 25 or more new bilties have been created without a backup.
- **Restore:** Prompts user to choose between **"Merge"** (adds imported records without deleting existing ones) or **"Overwrite"** (clean replacement).

---

### 10. Known Architectural Limitations

1. **LocalStorage Override Trap:** In `config.js`, `getConfig()` merges `{ ...DEFAULT_CONFIG, ...parsed }`. If `bkt_settings` exists in LocalStorage, any update made to `config.js` by a developer (such as updating an address, tagline, or bank detail) is silently overwritten by the older LocalStorage copy.
2. **Browser Asset Caching:** Browsers cache `.js` and `.css` files. Without cache-busting query strings (`?v=...`), clients often run stale JavaScript or CSS after updates.
3. **Multi-Tab Concurrency:** Without cloud sync active, two browser tabs opened simultaneously on the same machine calculate the same next challan number until one saves.
