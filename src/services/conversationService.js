import { storage } from "./storage.js";

const KEY = "conversations";
const CHAT_KEY = "chat_messages";

export const conversationService = {
  getAll() {
    return storage.get(KEY, []);
  },
  getById(id) {
    return this.getAll().find((c) => String(c.id) === String(id)) || null;
  },
  getByRequestId(requestId) {
    return this.getAll().find((c) => String(c.requestId) === String(requestId)) || null;
  },
  // برای یک درخواست پذیرفته‌شده فقط یک گفتگو ساخته می‌شود
  create({ requestId, jobId, employerId, freelancerId }) {
    const existing = this.getByRequestId(requestId);
    if (existing) return existing;

    const all = this.getAll();
    const nextId = all.reduce((max, c) => Math.max(max, Number(c.id) || 0), 0) + 1;
    const conversation = {
      id: nextId,
      requestId,
      jobId,
      employerId,
      freelancerId,
      createdAt: new Date().toISOString(),
      agreement: { status: "none" },
    };
    return storage.set(KEY, [conversation, ...all]) ? conversation : null;
  },
  update(id, changes) {
    const all = this.getAll().map((c) =>
      String(c.id) === String(id) ? { ...c, ...changes, id: c.id } : c
    );
    return storage.set(KEY, all) ? this.getById(id) : null;
  },
  clear() {
    storage.remove(KEY);
    storage.remove(CHAT_KEY);
  },
};