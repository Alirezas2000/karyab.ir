export function monthLabel(key, lang) {
  const [year, month] = key.split("-").map(Number);
  const locale = lang === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(locale, { month: "short", year: "2-digit" }).format(
    new Date(year, month - 1, 15)
  );
}