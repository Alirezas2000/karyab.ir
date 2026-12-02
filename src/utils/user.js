import { localized } from "./format.js";

export function getFullName(user, lang) {
  if (!user) return "";
  return `${localized(user.firstName, lang)} ${localized(user.lastName, lang)}`.trim();
}

export function getInitial(user, lang) {
  return String(localized(user?.firstName, lang) || "?").charAt(0);
}

// نام نمایشی: برای کارفرمای شرکتی نام شرکت، وگرنه نام کامل
export function getDisplayName(user, lang) {
  if (!user) return "";
  const company = localized(user.companyName, lang);
  return company || getFullName(user, lang);
}