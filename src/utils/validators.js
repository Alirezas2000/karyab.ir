const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value).trim());
}

export function toEnglishDigits(value) {
  return String(value ?? "")
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
}

// شماره موبایل را به شکل استاندارد 09xxxxxxxxx درمی‌آورد
export function normalizePhone(value) {
  let p = toEnglishDigits(value).replace(/[\s\-+()]/g, "");
  if (p.startsWith("0098")) p = p.slice(4);
  if (p.startsWith("98") && p.length === 12) p = p.slice(2);
  if (p.length === 10 && p.startsWith("9")) p = `0${p}`;
  return p;
}

export function isPhone(value) {
  return /^09\d{9}$/.test(value);
}