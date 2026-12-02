import { storage } from "./storage.js";

const KEY = "chat_messages";

export const MESSAGE_MAX = 1000;

export const chatService = {
  getAll() {
    return storage.get(KEY, []);
  },
  getByConversation(conversationId) {
    return this.getAll().filter((m) => String(m.conversationId) === String(conversationId));
  },
  _push(data) {
    const all = this.getAll();
    const nextId = all.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1;
    const message = { id: nextId, createdAt: new Date().toISOString(), ...data };
    return storage.set(KEY, [...all, message]) ? message : null;
  },
  add({ conversationId, senderId, text }) {
    return this._push({ type: "text", conversationId, senderId, text });
  },
  // رویدادهای سیستمی توافق (پیشنهاد، پذیرش، رد، لغو). متن آن‌ها هنگام نمایش ترجمه می‌شود.
  addEvent({ conversationId, actorId, event, amount }) {
    return this._push({ type: "system", conversationId, actorId, event, amount });
  },
};