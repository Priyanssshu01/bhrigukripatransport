/**
 * number-to-words.js - Converts numeric currency amounts to words in Indian Numbering System
 * and formats currency with Indian comma grouping (e.g. ₹45,500 / ₹10,000 / ₹500)
 */

function formatIndianCurrency(amount) {
  if (amount === null || amount === undefined || amount === "") return "";
  const cleaned = String(amount).replace(/,/g, "").replace(/₹/g, "").trim();
  if (cleaned === "" || isNaN(cleaned)) return "";
  const num = parseFloat(cleaned);
  return "₹" + num.toLocaleString("en-IN");
}

function numberToIndianWords(num) {
  if (num === null || num === undefined || num === "") return "";
  
  const cleaned = String(num).replace(/,/g, "").replace(/₹/g, "").trim();
  if (cleaned === "" || isNaN(cleaned)) return "";

  const n = parseFloat(cleaned);
  if (n === 0) return "Rupees Zero Only";
  if (n < 0) return "Minus " + numberToIndianWords(Math.abs(n));

  const singleDigits = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
  const twoDigits = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  function convertTwoDigit(val) {
    if (val === 0) return "";
    if (val < 10) return singleDigits[val];
    if (val >= 10 && val < 20) return twoDigits[val - 10];
    const t = Math.floor(val / 10);
    const u = val % 10;
    return tens[t] + (u > 0 ? " " + singleDigits[u] : "");
  }

  function convertThreeDigit(val) {
    const h = Math.floor(val / 100);
    const rem = val % 100;
    let res = "";
    if (h > 0) {
      res += singleDigits[h] + " Hundred";
      if (rem > 0) res += " ";
    }
    if (rem > 0) {
      res += convertTwoDigit(rem);
    }
    return res;
  }

  const parts = cleaned.split(".");
  let rupees = parseInt(parts[0], 10) || 0;
  const paise = parts.length > 1 ? parseInt(parts[1].slice(0, 2).padEnd(2, "0"), 10) : 0;

  let words = "";

  if (rupees > 0) {
    // Crores
    const crore = Math.floor(rupees / 10000000);
    rupees %= 10000000;
    if (crore > 0) {
      words += convertTwoDigit(crore) + " Crore ";
    }

    // Lakhs
    const lakh = Math.floor(rupees / 100000);
    rupees %= 100000;
    if (lakh > 0) {
      words += convertTwoDigit(lakh) + " Lakh ";
    }

    // Thousands
    const thousand = Math.floor(rupees / 1000);
    rupees %= 1000;
    if (thousand > 0) {
      words += convertTwoDigit(thousand) + " Thousand ";
    }

    // Hundreds & remaining
    if (rupees > 0) {
      words += convertThreeDigit(rupees) + " ";
    }
  }

  let result = "";
  if (words.trim().length > 0) {
    result = "Rupees " + words.trim();
  }

  if (paise > 0) {
    if (result.length > 0) {
      result += " and " + convertTwoDigit(paise) + " Paise";
    } else {
      result = convertTwoDigit(paise) + " Paise";
    }
  }

  // Ensure result strictly ends with "Only"
  result = result.trim();
  if (result.length > 0 && !result.endsWith("Only")) {
    result += " Only";
  }

  return result;
}
