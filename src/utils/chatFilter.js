import { toEnglishDigits } from "./validators.js";

// ارقام که با حداکثر دو جداکننده (فاصله، خط تیره، نقطه و ...) از هم جدا شده‌اند یک «دنباله» حساب می‌شوند
const DIGIT_RUN = /\d(?:[\s\-._/,،·]{0,2}\d)*/g;
const PHONE_RE = /^(?:0098|98|0)?9\d{9}$/;
const SHEBA_RE = /\bir[\s-]*\d{2}(?:[\s-]*\d){22}/i;

const LINK_PATTERNS = [
  /(?:https?:\/\/|www\.)\S+/i,
  /\b(?:t\.me|telegram\.me|wa\.me|whatsapp\.com|instagram\.com|ig\.me|linkedin\.com|discord\.gg|rubika\.ir|eitaa\.com|sapp\.ir|igap\.net)\S*/i,
  /\b[a-z0-9][a-z0-9-]*\.(?:com|net|org|ir|io|me|co|info|app|xyz|biz)\b/i,
  /[\w.+-]+@[\w-]+\.[\w.-]+/,
  /(?:^|\s)@[a-z0-9_.]{4,}/i,
];

// خروجی: آرایه‌ای از "phone" و "card" و "link"
// این فیلتر فقط نمایشی است و امنیت واقعی ندارد.
export function findSensitive(text) {
  const normalized = toEnglishDigits(String(text || ""));
  const found = new Set();

  const runs = normalized.match(DIGIT_RUN) || [];
  runs.forEach((run) => {
    const digits = run.replace(/\D/g, "");
    if (PHONE_RE.test(digits) || /09\d{9}/.test(digits)) found.add("phone");
    if (digits.length >= 16 && digits.length <= 19) found.add("card");
  });

  if (SHEBA_RE.test(normalized)) found.add("card");
  if (LINK_PATTERNS.some((pattern) => pattern.test(normalized))) found.add("link");

  return [...found];
}