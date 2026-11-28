/**
 * config.js - Default Company & Bilty Configuration
 * Bhrigu Kripa Transport
 */

const APP_VERSION = "1.2.0";
if (typeof window !== "undefined") {
  window.APP_VERSION = APP_VERSION;
}

const DEFAULT_CONFIG = {
  // Company details
  companyName: "Bhrigu Kripa Transport",
  memoTitle: "FREIGHT SETTLEMENT MEMO",
  lrTitle: "CONSIGNMENT NOTE / LORRY RECEIPT",
  taglines: [
    "All Subject to Dhanbad Jurisdiction",
    "TRANSPORT CONTRACTOR & COMMISSION AGENT",
    "ALL INDIA SERVICE AVAILABLE"
  ],
  headOffice: "At- Khilkanali, P.O.- Bhitia, Govindpur, Dhanbad - 828109",
  branchOffice: "G.T.Road, Kowabandh, Govindpur-828109, Dhanbad (Jharkhand)",
  gstin: "20AKAPJ3435E1ZY",
  // Fixed phone numbers: exactly 9576195216, 9572832737, 9128195216
  phones: ["9576195216", "9572832737", "9128195216"],
  // Email and Website
  email: "bhrigukripatransport.india@gmail.com",
  website: "https://bhrigukripatransport.com/",
  bankDetails: "A/c No: 201003618876 | IFSC: INDB0000873 | Bank: IndusInd Bank | Branch: Govindpur",
  highlightBankBox: true, // ON / OFF setting for yellow highlighter background
  
  // Asset Paths & Logo print mode
  logoPath: "assets/logo.png",
  truckPath: "assets/truck.png",
  logoPrintMode: "color", // "color" or "bw"
  
  // Counters configuration: physical pad started at 1-100; First software bilty is 101. LR starts at 1.
  startingChallanNo: 101,
  startingLrNo: 1,

  // LR Terms & Conditions (Short generic placeholder)
  lrPrintTerms: "bottom", // "bottom", "back", "off"
  lrTermsText: "1. Consignment booked strictly at Owner's / Carrier's Risk unless expressly insured.\n2. Carrier is not responsible for loss, breakage, leakage, or force majeure during transit.\n3. Goods must be claimed within 15 days of arrival at destination, failing which demurrage charges apply.\n4. All disputes are subject exclusively to Dhanbad jurisdiction.",

  // Default values
  defaultPaymentType: "TO PAY",
  defaultRisk: "OWNER'S RISK",
  defaultShortageOptions: [
    "upto 300 / 200 / 100 Kgs. not disputable",
    "upto 300 Kgs. not disputable",
    "upto 200 Kgs. not disputable",
    "upto 100 Kgs. not disputable",
    "No Shortage Allowed",
    "As per weighbridge slip"
  ],
  defaultShortage: "upto 300 / 200 / 100 Kgs. not disputable",
  
  // Standard terms printed on memo (Full text without any truncation)
  termsAndConditions: [
    "1. We shall not be responsible for the intimation regarding non delivery of materials after 30 days.",
    "2. Company or Lorry Driver and Owner is not responsible for leakage, breakage and damage of goods.",
    "3. During after challan is signed till the delivery of goods in satisfactory condition the total risk, what ever will be on truck owner and his driver after challan is signed by any of them."
  ],

  // 3 Copies configuration for Freight Settlement Memo
  copies: [
    { id: 1, code: "transporter", title: "TRANSPORTER / OFFICE COPY", tintClass: "copy-transporter", printColor: "#fff1f2" },
    { id: 2, code: "driver", title: "DRIVER / VEHICLE COPY", tintClass: "copy-driver", printColor: "#fefce8" },
    { id: 3, code: "consignor", title: "CONSIGNOR COPY", tintClass: "copy-consignor", printColor: "#f0f9ff" }
  ],

  // 3 Copies configuration for Lorry Receipt (LR)
  copiesLr: [
    { id: 1, code: "consignor", title: "CONSIGNOR COPY", tintClass: "copy-consignor", printColor: "#f0f9ff" },
    { id: 2, code: "consignee_office", title: "TRANSPORTER / OFFICE COPY", tintClass: "copy-transporter", printColor: "#fff1f2" },
    { id: 3, code: "lorry", title: "LORRY / DRIVER COPY", tintClass: "copy-driver", printColor: "#fefce8" }
  ]
};

// Clean format helper for displaying website on print/UI without protocol or trailing slash
function formatDisplayWebsite(url) {
  if (!url) return "";
  return url.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
}

// Function to get active config (saved in localStorage or default)
function getConfig() {
  try {
    const saved = localStorage.getItem("bkt_settings");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.phones || !parsed.phones.length) {
        parsed.phones = [...DEFAULT_CONFIG.phones];
      }
      // Strictly enforce real company addresses
      if (!parsed.headOffice || parsed.headOffice.includes("Dhanbad Road")) {
        parsed.headOffice = DEFAULT_CONFIG.headOffice;
      }
      if (!parsed.branchOffice || parsed.branchOffice.includes("Mandi Gate")) {
        parsed.branchOffice = DEFAULT_CONFIG.branchOffice;
      }
      return { ...DEFAULT_CONFIG, ...parsed };
    }
  } catch (e) {
    console.error("Error reading bkt_settings from localStorage", e);
  }
  return { ...DEFAULT_CONFIG };
}

// Function to save config
function saveConfig(updatedConfig) {
  try {
    localStorage.setItem("bkt_settings", JSON.stringify(updatedConfig));
    return true;
  } catch (e) {
    console.error("Error saving bkt_settings to localStorage", e);
    return false;
  }
}

// Reset only company profile fields to defaults, keeping counter, history, and logos
function resetCompanyProfileToDefaults() {
  try {
    const current = getConfig();
    const updated = {
      ...current,
      companyName: DEFAULT_CONFIG.companyName,
      memoTitle: DEFAULT_CONFIG.memoTitle,
      lrTitle: DEFAULT_CONFIG.lrTitle,
      taglines: [...DEFAULT_CONFIG.taglines],
      headOffice: DEFAULT_CONFIG.headOffice,
      branchOffice: DEFAULT_CONFIG.branchOffice,
      gstin: DEFAULT_CONFIG.gstin,
      phones: [...DEFAULT_CONFIG.phones],
      email: DEFAULT_CONFIG.email,
      website: DEFAULT_CONFIG.website,
      bankDetails: DEFAULT_CONFIG.bankDetails,
      highlightBankBox: DEFAULT_CONFIG.highlightBankBox
    };
    saveConfig(updated);
    return true;
  } catch (e) {
    console.error("Error resetting company profile", e);
    return false;
  }
}

// Automatic Version Check & Safe Migration Mechanism
function checkAndApplyAppVersionUpdates() {
  try {
    const savedVersion = localStorage.getItem("bkt_app_version");
    
    // First time initializing versioning
    if (!savedVersion) {
      localStorage.setItem("bkt_app_version", APP_VERSION);
      return;
    }

    // New version detected
    if (savedVersion !== APP_VERSION) {
      console.log(`BKT App Update: Migrating from v${savedVersion} to v${APP_VERSION}`);
      const savedSettingsRaw = localStorage.getItem("bkt_settings");
      
      if (savedSettingsRaw) {
        const savedSettings = JSON.parse(savedSettingsRaw);
        
        // Detect if user had customized specific profile fields
        const hasCustomProfileEdits = 
          (savedSettings.companyName && savedSettings.companyName !== DEFAULT_CONFIG.companyName) ||
          (savedSettings.gstin && savedSettings.gstin !== DEFAULT_CONFIG.gstin) ||
          (savedSettings.email && savedSettings.email !== DEFAULT_CONFIG.email) ||
          (savedSettings.bankDetails && savedSettings.bankDetails !== DEFAULT_CONFIG.bankDetails);

        if (hasCustomProfileEdits) {
          const userApproved = confirm(
            `A new application update (v${APP_VERSION}) is available!\n\n` +
            `Would you like to refresh Company Profile defaults (addresses, bank details, etc.) from the new update?\n\n` +
            `Click OK to update company details to the latest version.\n` +
            `Click Cancel to keep your existing customized company profile.\n\n` +
            `(Note: Your Bilty history, Challan counter, and saved parties will remain 100% safe).`
          );
          if (userApproved) {
            resetCompanyProfileToDefaults();
          }
        } else {
          // No user custom edits detected; safely refresh to newest defaults
          resetCompanyProfileToDefaults();
        }
      }
      
      // Update stored version
      localStorage.setItem("bkt_app_version", APP_VERSION);
    }
  } catch (err) {
    console.error("Error during app version check:", err);
  }
}

// Auto-run version check on script load
if (typeof window !== "undefined") {
  checkAndApplyAppVersionUpdates();
}

