export const SUPPORTED_LANGS = ["fa", "en"];
export const DEFAULT_LANG = "fa";
const STORAGE_KEY = "karyab_lang";

export function getLangFromPath(pathname) {
  const first = pathname.split("/").filter(Boolean)[0];
  return SUPPORTED_LANGS.includes(first) ? first : null;
}

export function getStoredLang() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return SUPPORTED_LANGS.includes(value) ? value : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

export function storeLang(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
}

export function getByPath(obj, path) {
  return path.split(".").reduce(
    (acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined),
    obj
  );
}

export function interpolate(str, params) {
  if (!params) return str;
  return str.replace(/\{(\w+)\}/g, (match, key) =>
    params[key] !== undefined ? params[key] : match
  );
}