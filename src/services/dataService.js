import categoriesSeed from "../data/categories.json";
import jobsSeed from "../data/jobs.json";
import reviewsSeed from "../data/reviews.json";
import usersSeed from "../data/users.json";
import requestsSeed from "../data/requests.json";
import packagesSeed from "../data/packages.json";
import otpCodes from "../data/otp-codes.json";
import { storage } from "./storage.js";
import { DEMO_PASSWORD, demoHash } from "../utils/demoHash.js";

// اگر داده‌های اولیه JSON را تغییر دادید، این عدد را بالا ببرید تا داده‌های ذخیره‌شده دوباره ساخته شوند.
const DATA_VERSION = "3";

const KEYS = {
  version: "data_version",
  jobs: "jobs",
  reviews: "reviews",
  users: "users",
  messages: "messages",
  requests: "requests",
  payments: "payments",
};

function seedUsers() {
  const seedIds = new Set(usersSeed.map((u) => u.id));
  const registered = (storage.get(KEYS.users, []) || []).filter((u) => !seedIds.has(u.id));
  const passwordHash = demoHash(DEMO_PASSWORD);
  const seeded = usersSeed.map((u) => ({ ...u, passwordHash, blocked: false }));
  storage.set(KEYS.users, [...seeded, ...registered]);
}

function seedAll() {
  storage.set(KEYS.jobs, jobsSeed);
  storage.set(KEYS.reviews, reviewsSeed);
  storage.set(KEYS.requests, requestsSeed);
  seedUsers();
  storage.set(KEYS.version, DATA_VERSION);
}

export function initData() {
  const versionChanged = storage.get(KEYS.version) !== DATA_VERSION;
  const missing =
    !Array.isArray(storage.get(KEYS.jobs)) ||
    !Array.isArray(storage.get(KEYS.reviews)) ||
    !Array.isArray(storage.get(KEYS.users));
  if (versionChanged || missing) seedAll();

  // درخواست‌های نمونه فقط یک بار و بدون پاک کردن داده‌های دیگر اضافه می‌شوند
  if (!Array.isArray(storage.get(KEYS.requests))) {
    storage.set(KEYS.requests, requestsSeed);
  }
}

export function resetDemoData() {
  seedAll();
}

export const categoryService = {
  getAll() {
    return categoriesSeed;
  },
  getById(id) {
    return categoriesSeed.find((c) => c.id === id) || null;
  },
};

export const jobService = {
  getAll() {
    return storage.get(KEYS.jobs, []);
  },
  getById(id) {
    return this.getAll().find((j) => String(j.id) === String(id)) || null;
  },
  add(job) {
    const all = this.getAll();
    const nextId = all.reduce((max, j) => Math.max(max, Number(j.id) || 0), 0) + 1;
    const newJob = {
      status: "open",
      publishedAt: new Date().toISOString().slice(0, 10),
      ...job,
      id: nextId,
    };
    storage.set(KEYS.jobs, [newJob, ...all]);
    return newJob;
  },
  update(id, changes) {
    const all = this.getAll().map((j) =>
      String(j.id) === String(id) ? { ...j, ...changes, id: j.id } : j
    );
    storage.set(KEYS.jobs, all);
    return this.getById(id);
  },
  remove(id) {
    storage.set(
      KEYS.jobs,
      this.getAll().filter((j) => String(j.id) !== String(id))
    );
  },
};

export const reviewService = {
  getAll() {
    return storage.get(KEYS.reviews, []);
  },
};

export const messageService = {
  getAll() {
    return storage.get(KEYS.messages, []);
  },
  add(data) {
    const all = this.getAll();
    const nextId = all.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1;
    const message = {
      id: nextId,
      read: false,
      createdAt: new Date().toISOString(),
      ...data,
    };
    storage.set(KEYS.messages, [message, ...all]);
    return message;
  },
};

export const userService = {
  getAll() {
    return storage.get(KEYS.users, []);
  },
  getById(id) {
    return this.getAll().find((u) => u.id === id) || null;
  },
  getByPhone(phone) {
    return this.getAll().find((u) => u.phone === phone) || null;
  },
  add(data) {
    const user = {
      id: `u-${Date.now().toString(36)}`,
      blocked: false,
      createdAt: new Date().toISOString().slice(0, 10),
      ...data,
    };
    storage.set(KEYS.users, [...this.getAll(), user]);
    return user;
  },
  update(id, changes) {
    const all = this.getAll().map((u) => (u.id === id ? { ...u, ...changes, id: u.id } : u));
    const saved = storage.set(KEYS.users, all);
    return saved ? this.getById(id) : null;
  },
};

export const requestService = {
  getAll() {
    return storage.get(KEYS.requests, []);
  },
  getById(id) {
    return this.getAll().find((r) => String(r.id) === String(id)) || null;
  },
  add(data) {
    const all = this.getAll();
    const nextId = all.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;
    const request = {
      status: "pending",
      createdAt: new Date().toISOString(),
      ...data,
      id: nextId,
    };
    return storage.set(KEYS.requests, [request, ...all]) ? request : null;
  },
  update(id, changes) {
    const all = this.getAll().map((r) =>
      String(r.id) === String(id) ? { ...r, ...changes, id: r.id } : r
    );
    return storage.set(KEYS.requests, all) ? this.getById(id) : null;
  },
};

export const packageService = {
  getAll() {
    return packagesSeed;
  },
  getById(id) {
    return packagesSeed.find((p) => p.id === id) || null;
  },
};

function makeTransactionNumber() {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `KRY-${Date.now().toString(36).toUpperCase()}-${random}`;
}

export const paymentService = {
  getAll() {
    return storage.get(KEYS.payments, []);
  },
  add(data) {
    const all = this.getAll();
    const nextId = all.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;
    const payment = {
      id: nextId,
      transactionNumber: makeTransactionNumber(),
      createdAt: new Date().toISOString(),
      ...data,
    };
    storage.set(KEYS.payments, [payment, ...all]);
    return payment;
  },
};

let otpSet = null;

export const otpService = {
  // در حالت دمو هر کد چهاررقمی داخل otp-codes.json معتبر است
  isValid(code) {
    if (!otpSet) otpSet = new Set(otpCodes.map(Number));
    return otpSet.has(Number(code));
  },
};