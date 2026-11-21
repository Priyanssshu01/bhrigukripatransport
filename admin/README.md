# Bhrigu Kripa Transport - Freight Settlement Memo (Bilty) System

An offline-first, local web application designed to generate, manage, search, and print 3-copy **Freight Settlement Memos (Bilties / Challans)** for **Bhrigu Kripa Transport**, Dhanbad.

---

## 🏁 START HERE (Simple Step-by-Step Guide)

### 1. How to Open the App
- Open this folder in File Explorer and **double-click `index.html`** in your web browser (Google Chrome, Microsoft Edge, Brave, or Firefox).
- No internet connection, web server, or software installation is required!

### 2. How to Create & Print a Bilty
1. The app automatically assigns the next sequential number starting at **Challan No. 101+** (physical pad numbers 1-100 are preserved).
2. Fill in the **Route** (FROM / TO), **Consignor**, **Consignee**, **Goods**, **Actual Weight**, and **Vehicle / Driver details**.
   *(Party GSTIN and driver details can be left blank if not yet available — blank fields will print clean dotted lines for handwriting!)*
3. Amounts format automatically in Indian Rupees (e.g. `₹ 45,000`), and amount in words finishes with `"Only"`.
4. Click **"💾 Save Bilty"** (the record is safely saved into local storage, and the counter automatically advances to the next number).
5. Click **"🖨️ Print All 3 Copies (Ctrl+P)"**:
   - In the print dialog, ensure:
     - **Destination**: Your printer (or "Save as PDF")
     - **Layout**: **Landscape** (A4)
     - **Margins**: **Default** or **None** (minimum 8mm safe margin enforced)
     - **Options**: Check **"Background graphics"** (to print the yellow bank box and copy tints)
     - **Scale**: **100%**
   - Click Print — exactly 3 pages will print:
     1. **TRANSPORTER / OFFICE COPY** (Pink tint)
     2. **DRIVER / VEHICLE COPY** (Yellow tint)
     3. **CONSIGNOR COPY** (Blue tint)

### 3. How to Find & Reprint an Old Bilty
1. Click **"History & Search"** in the top navigation bar (or open `history.html`).
2. Search by Challan number, consignor, consignee, vehicle number, or date range.
3. Click **"🖨️ Print (3)"** to instantly reprint all 3 copies, or click **"✏️ Edit"** to modify it, or **"📋 Duplicate"** for recurring loads.
4. Click **"📊 Export to Excel (CSV)"** to download your full ledger anytime.

### 4. How to Take a Backup & Restore
- **Backup**: Click the visible **"💾 Backup Now"** button in the top navigation bar anytime (or go to Settings -> "Download Full Backup (JSON)"). Keep this file on your hard drive, email, or a pen drive.
- **Reminder**: If 7 days pass or 25 new documents are generated without a backup, a reminder banner will pop up to protect your records.
- **Restore**: On a new computer or new browser, go to **Settings** (`settings.html`) -> click **"📤 Restore From JSON File"** and choose your backup file. All your bilties, parties, and vehicle history will be restored immediately!

### 5. Need a Practice Print?
- Click the **"📄 Print Test Page"** button on the main screen. It prints a single sample copy clearly stamped **"TEST SAMPLE • NOT FOR DISPATCH"** with challan number displaying **TEST**, without consuming or advancing your Challan number sequence!

---

## 📑 Core Features & Upgraded Layout

### 1. Unified Single Outer Border Layout
- Whole memo is enclosed in **ONE dark 1.5px outer border** with 2px rounded corners, 4mm inside the 8mm page margin (dimensions: 273mm x 186mm).
- Inner boxes and lines use neat 0.75px borders for an authentic, professional layout.
- The entire memo fits comfortably on ONE single page with at least 6mm bottom clearance inside the border.

### 2. Header Bank Details Box
- Prominently arranged in the header to the right of the company name block and below the website:
  - Row 1: **BANK DETAILS**
  - Row 2: **A/c No: 201003618876**
  - Row 3: **IFSC: INDB0000873**
  - Row 4: **IndusInd Bank, Govindpur Branch**
- Vibrant yellow highlighter background (`#FFEB3B`) with dark border (can be toggled ON/OFF in Settings).

### 3. Mathematical 100% Horizontal Row Alignment
- SL. NO. 1 to 6 sit on the exact same horizontal line as each description row (6 unified `<tr>` rows):
  1. One Truck Load
  2. Party GSTIN
  3. Shortage
  4. Advance
  5. Guarantee Charge
  6. Octroi will be paid by the consignee (label bold, plain text, not italicized).

### 4. Authentic Details & Driver/Owner Block
- **Maharishi Bhrigu Full Color Logo**: 28mm wide, natural aspect ratio, 0.5px border.
- **Signatures Row**: 18mm tall with Driver's Signature, Consignor Signature, and Manager (spaced >= 8mm inside page edge).
- **Driver & Owner Block**: Truck no., Owner's name, Address, Ph. No., Driver's Name, Driver's L. No., Address with handwriting dotted lines and center truck illustration.
- **Color Standards**: Solid black (`#000`) for all amounts, with Indian number formatting and words ending in `"Only"`. No red text.

---

## 🖨️ Recommended Print Settings
1. **Destination**: Select your printer (or "Save as PDF").
2. **Layout**: **Landscape** (A4).
3. **Pages**: All (will print exactly 3 pages).
4. **Margins**: **Default** or **None** (minimum 8mm margin enforced in CSS).
5. **Options**: Check **"Background graphics"** (to print copy tints and the yellow bank box).
6. **Headers & Footers**: **Uncheck** (removes browser URLs and date stamps).
7. **Scale**: **100%**.
