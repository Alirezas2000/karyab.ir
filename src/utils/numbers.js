import { toEnglishDigits } from "./validators.js";

export function parseNumber(text) {
  const clean = toEnglishDigits(text).replace(/[,٬،\s]/g, "");
  return /^\d+$/.test(clean) ? Number(clean) : NaN;
}