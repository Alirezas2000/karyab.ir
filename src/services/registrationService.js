import { sessionStore } from "./storage.js";

const KEY = "register_draft";

// پیش‌نویس مراحل ثبت‌نام (فقط تا بستن تب نگه داشته می‌شود)
export const registrationService = {
  get() {
    return sessionStore.get(KEY, {}) || {};
  },
  start(phone) {
    sessionStore.set(KEY, { phone, verified: false });
  },
  update(patch) {
    const next = { ...this.get(), ...patch };
    sessionStore.set(KEY, next);
    return next;
  },
  clear() {
    sessionStore.remove(KEY);
  },
};