export function localized(value, lang) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" || typeof value === "number") return value;
  return value[lang] ?? value.fa ?? value.en ?? "";
}

export function formatNumber(n, lang) {
  return new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US").format(n);
}

export function formatDate(iso, lang) {
  const locale = lang === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(iso));
}

export function formatTime(iso, lang) {
  const locale = lang === "fa" ? "fa-IR" : "en-US";
  return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(
    new Date(iso)
  );
}

export function formatDateTime(iso, lang) {
  const locale = lang === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(iso)
  );
}

export function isToday(iso) {
  return new Date(iso).toDateString() === new Date().toDateString();
}