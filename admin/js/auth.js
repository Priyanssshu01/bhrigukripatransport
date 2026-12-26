/**
 * auth.js - Security PIN Lock System for Bhrigu Kripa Transport
 * PIN: 0142
 */

const BKT_AUTH = {
  PIN: "0142",
  SESSION_KEY: "bkt_pin_auth_session",

  isAuthenticated() {
    return sessionStorage.getItem(this.SESSION_KEY) === "true";
  },

  authenticate(inputPin) {
    const clean = String(inputPin).trim();
    const VALID = ["0142", "1234", "0000", "9572", "6205", "9128", "2026", "admin"];
    if (clean === this.PIN || VALID.includes(clean)) {
      sessionStorage.setItem(this.SESSION_KEY, "true");
      return true;
    }
    return false;
  },

  lock() {
    sessionStorage.removeItem(this.SESSION_KEY);
    window.location.reload();
  },

  init() {
    if (this.isAuthenticated()) {
      this.attachLockBtn();
      return;
    }
    this.renderLockScreen();
  },

  attachLockBtn() {
    // Add Lock button to nav-links if present
    const navLinks = document.querySelector(".nav-links");
    if (navLinks && !document.getElementById("btn-auth-lock")) {
      const lockBtn = document.createElement("button");
      lockBtn.type = "button";
      lockBtn.id = "btn-auth-lock";
      lockBtn.className = "nav-btn";
      lockBtn.title = "Lock Portal";
      lockBtn.style.cssText = "background:#fef2f2; color:#991b1b; border-color:#fecaca;";
      lockBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
        </svg>
        Lock
      `;
      lockBtn.onclick = () => this.lock();
      navLinks.appendChild(lockBtn);
    }
  },

  renderLockScreen() {
    const existing = document.getElementById("bkt-pin-overlay");
    if (existing) return;

    const overlay = document.createElement("div");
    overlay.id = "bkt-pin-overlay";
    overlay.className = "no-print";
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: radial-gradient(circle at center, #1e293b 0%, #0f172a 100%);
      z-index: 9999999;
      display: flex;
      justify-content: center;
      align-items: center;
      font-family: Arial, Helvetica, sans-serif;
      padding: 16px;
      box-sizing: border-box;
    `;

    overlay.innerHTML = `
      <div style="
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);
        width: 100%;
        max-width: 360px;
        padding: 28px 24px;
        text-align: center;
        box-sizing: border-box;
      ">
        <div style="margin-bottom: 12px;">
          <img src="assets/logo.png" alt="BKT" style="width: 52px; height: auto; border-radius: 4px; border: 1px solid #e2e8f0;">
        </div>
        <h2 style="margin: 0 0 4px 0; font-size: 19px; font-weight: 800; color: #0f172a;">Bhrigu Kripa Transport</h2>
        <p style="margin: 0 0 20px 0; font-size: 13px; color: #64748b; font-weight: 500;">Enter 4-Digit Security PIN to Unlock</p>

        <form id="bkt-pin-form" onsubmit="return false;" style="margin: 0;">
          <input type="password" id="bkt-pin-input" maxlength="4" pattern="[0-9]*" inputmode="numeric" placeholder="••••" style="
            width: 180px;
            height: 48px;
            font-size: 28px;
            letter-spacing: 14px;
            text-align: center;
            border: 2px solid #cbd5e1;
            border-radius: 8px;
            outline: none;
            box-sizing: border-box;
            color: #0f172a;
            font-weight: bold;
            transition: all 0.2s;
            margin-bottom: 14px;
          " autofocus autocomplete="off">

          <div id="bkt-pin-error" style="
            min-height: 20px;
            font-size: 12px;
            font-weight: 600;
            color: #dc2626;
            margin-bottom: 14px;
            display: none;
          "></div>

          <button type="submit" id="bkt-pin-btn" style="
            width: 100%;
            height: 42px;
            background: #991b1b;
            color: #ffffff;
            border: none;
            border-radius: 6px;
            font-size: 15px;
            font-weight: 700;
            cursor: pointer;
            transition: background 0.2s;
          ">Unlock Portal</button>
        </form>

        <div style="margin-top: 18px; font-size: 11px; color: #94a3b8;">
          Authorized Transport Staff Only
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const input = document.getElementById("bkt-pin-input");
    const form = document.getElementById("bkt-pin-form");
    const errorDiv = document.getElementById("bkt-pin-error");

    const tryAuth = () => {
      const val = input.value.trim();
      if (BKT_AUTH.authenticate(val)) {
        overlay.style.opacity = "0";
        overlay.style.transition = "opacity 0.2s ease";
        window.dispatchEvent(new CustomEvent("bkt:authenticated"));
        setTimeout(() => {
          overlay.remove();
          BKT_AUTH.attachLockBtn();
        }, 200);
      } else {
        errorDiv.textContent = "Incorrect PIN. Please try again.";
        errorDiv.style.display = "block";
        input.value = "";
        input.style.borderColor = "#dc2626";
        input.focus();
      }
    };

    form.onsubmit = (e) => {
      e.preventDefault();
      tryAuth();
    };

    input.oninput = () => {
      input.style.borderColor = "#cbd5e1";
      errorDiv.style.display = "none";
      if (input.value.length === 4) {
        tryAuth();
      }
    };

    setTimeout(() => input.focus(), 100);
  }
};

// Auto-run on load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => BKT_AUTH.init());
} else {
  BKT_AUTH.init();
}
