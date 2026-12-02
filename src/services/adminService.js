import adminData from "../data/admin.json";
import paymentsSeed from "../data/payments.json";
import {
  jobService,
  paymentService,
  requestService,
  resetDemoData,
  userService,
} from "./dataService.js";
import { conversationService } from "./conversationService.js";
import { storage } from "./storage.js";

const PREFIX = "karyab_";

export const DATA_KEYS = [
  "jobs",
  "users",
  "requests",
  "reviews",
  "messages",
  "conversations",
  "chat_messages",
  "payments",
];

const PLAN_ORDER = ["bronze", "gold", "diamond"];

function read(key) {
  const value = storage.get(key, []);
  return Array.isArray(value) ? value : [];
}

// ---------- حساب ادمین و پرداخت‌ها ----------

export function getAdminAccount() {
  return adminData;
}

// خریدهای نمونه + خریدهای نمایشی که در همین مرورگر انجام شده‌اند
export function getAllPayments() {
  return [...paymentsSeed, ...paymentService.getAll()];
}

// ---------- آمار ----------

function monthKey(iso) {
  return String(iso).slice(0, 7);
}

// فهرست پیوسته ماه‌ها از اولین ماه تا ماه جاری (حداکثر ۱۲ ماه آخر)
function monthRange(keys) {
  if (keys.length === 0) return [];
  const sorted = [...keys].sort();
  const first = sorted[0];
  const last = [sorted[sorted.length - 1], monthKey(new Date().toISOString())].sort().pop();

  let [year, month] = first.split("-").map(Number);
  const [lastYear, lastMonth] = last.split("-").map(Number);
  const result = [];

  while (year < lastYear || (year === lastYear && month <= lastMonth)) {
    result.push(`${year}-${String(month).padStart(2, "0")}`);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return result.slice(-12);
}

function buildRevenueByMonth(payments) {
  const sums = {};
  payments.forEach((p) => {
    const key = monthKey(p.createdAt);
    sums[key] = (sums[key] || 0) + (Number(p.amount) || 0);
  });
  return monthRange(Object.keys(sums)).map((month) => ({ month, amount: sums[month] || 0 }));
}

export function buildAdminStats() {
  const users = userService.getAll();
  const jobs = jobService.getAll();
  const requests = requestService.getAll();
  const payments = getAllPayments();

  const projectsByStatus = { open: 0, inProgress: 0, completed: 0 };
  jobs.forEach((job) => {
    const status = job.status === "inProgress" || job.status === "completed" ? job.status : "open";
    projectsByStatus[status] += 1;
  });

  const requestsByStatus = { pending: 0, accepted: 0, rejected: 0 };
  requests.forEach((request) => {
    if (request.status in requestsByStatus) requestsByStatus[request.status] += 1;
  });

  const categoryCounts = {};
  jobs.forEach((job) => {
    categoryCounts[job.categoryId] = (categoryCounts[job.categoryId] || 0) + 1;
  });
  const projectsByCategory = Object.entries(categoryCounts)
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id))
    .slice(0, 6);

  return {
    totals: {
      users: users.length,
      employers: users.filter((u) => u.role === "employer").length,
      freelancers: users.filter((u) => u.role === "freelancer").length,
      projects: jobs.length,
      requests: requests.length,
      completed: projectsByStatus.completed,
      revenue: payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0),
    },
    projectsByStatus,
    requestsByStatus,
    projectsByCategory,
    revenueByMonth: buildRevenueByMonth(payments),
  };
}

export function buildDetailedStats() {
  const users = userService.getAll();
  const jobs = jobService.getAll();
  const requests = requestService.getAll();
  const payments = getAllPayments();
  const conversations = conversationService.getAll();
  const usersById = Object.fromEntries(users.map((u) => [u.id, u]));

  const totalBudget = jobs.reduce((sum, j) => sum + (Number(j.price) || 0), 0);
  const avgBudget = jobs.length ? Math.round(totalBudget / jobs.length) : 0;
  const avgProposal = requests.length
    ? Math.round(requests.reduce((sum, r) => sum + (Number(r.price) || 0), 0) / requests.length)
    : 0;

  const decided = requests.filter((r) => r.status === "accepted" || r.status === "rejected");
  const accepted = decided.filter((r) => r.status === "accepted").length;
  const acceptRate = decided.length ? Math.round((accepted / decided.length) * 100) : 0;

  const planTotals = {};
  payments.forEach((p) => {
    const entry = planTotals[p.planId] || { planId: p.planId, count: 0, amount: 0 };
    entry.count += 1;
    entry.amount += Number(p.amount) || 0;
    planTotals[p.planId] = entry;
  });
  const revenueByPlan = Object.values(planTotals).sort(
    (a, b) => PLAN_ORDER.indexOf(a.planId) - PLAN_ORDER.indexOf(b.planId)
  );

  const projectMonths = {};
  jobs.forEach((j) => {
    if (j.publishedAt) projectMonths[monthKey(j.publishedAt)] = (projectMonths[monthKey(j.publishedAt)] || 0) + 1;
  });
  const requestMonths = {};
  requests.forEach((r) => {
    if (r.createdAt) requestMonths[monthKey(r.createdAt)] = (requestMonths[monthKey(r.createdAt)] || 0) + 1;
  });
  const activityByMonth = monthRange([
    ...Object.keys(projectMonths),
    ...Object.keys(requestMonths),
  ]).map((month) => ({
    month,
    projects: projectMonths[month] || 0,
    proposals: requestMonths[month] || 0,
  }));

  const employerCounts = {};
  jobs.forEach((j) => {
    employerCounts[j.employerId] = (employerCounts[j.employerId] || 0) + 1;
  });
  const topEmployers = Object.entries(employerCounts)
    .map(([id, count]) => ({
      id,
      count,
      user: usersById[id] || null,
      fallbackName: jobs.find((j) => j.employerId === id)?.employerName || "",
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const freelancerCounts = {};
  requests.forEach((r) => {
    freelancerCounts[r.freelancerId] = (freelancerCounts[r.freelancerId] || 0) + 1;
  });
  const topFreelancers = Object.entries(freelancerCounts)
    .map(([id, count]) => ({ id, count, user: usersById[id] || null }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    avgBudget,
    totalBudget,
    avgProposal,
    acceptRate,
    chats: conversations.length,
    agreements: conversations.filter((c) => c.agreement?.status === "agreed").length,
    usersByRole: {
      employer: users.filter((u) => u.role === "employer").length,
      freelancer: users.filter((u) => u.role === "freelancer").length,
    },
    revenueByPlan,
    activityByMonth,
    topEmployers,
    topFreelancers,
  };
}

// ---------- عملیات مدیریتی (همه روی LocalStorage) ----------

function removeConversations(predicate) {
  const conversations = read("conversations");
  const removedIds = conversations.filter(predicate).map((c) => String(c.id));
  if (removedIds.length === 0) return;
  storage.set("conversations", conversations.filter((c) => !predicate(c)));
  storage.set(
    "chat_messages",
    read("chat_messages").filter((m) => !removedIds.includes(String(m.conversationId)))
  );
}

function releaseJob(job) {
  const next = { ...job };
  delete next.acceptedRequestId;
  delete next.freelancerId;
  if (next.status === "inProgress") next.status = "open";
  return next;
}

// حذف درخواست‌ها به‌همراه گفتگوهایشان؛ پروژه «در حال انجام» دوباره باز می‌شود
function deleteRequests(predicate) {
  const requests = read("requests");
  const removed = requests.filter(predicate);
  if (removed.length === 0) return true;

  const ids = new Set(removed.map((r) => String(r.id)));
  const ok = storage.set(
    "requests",
    requests.filter((r) => !ids.has(String(r.id)))
  );
  removeConversations((c) => ids.has(String(c.requestId)));
  storage.set(
    "jobs",
    read("jobs").map((j) =>
      j.acceptedRequestId !== undefined && ids.has(String(j.acceptedRequestId)) ? releaseJob(j) : j
    )
  );
  return ok;
}

export function deleteRequest(requestId) {
  return deleteRequests((r) => String(r.id) === String(requestId));
}

export function setJobModeration(jobId, moderation) {
  const jobs = read("jobs").map((j) =>
    String(j.id) === String(jobId)
      ? { ...j, moderation, moderatedAt: new Date().toISOString() }
      : j
  );
  return storage.set("jobs", jobs);
}

export function deleteJobCascade(jobId) {
  deleteRequests((r) => String(r.jobId) === String(jobId));
  return storage.set(
    "jobs",
    read("jobs").filter((j) => String(j.id) !== String(jobId))
  );
}

export function setUserBlocked(userId, blocked) {
  const users = read("users").map((u) => (u.id === userId ? { ...u, blocked } : u));
  return storage.set("users", users);
}

export function deleteUserCascade(userId) {
  read("jobs")
    .filter((j) => j.employerId === userId)
    .forEach((j) => deleteJobCascade(j.id));
  deleteRequests((r) => r.freelancerId === userId || r.employerId === userId);
  return storage.set(
    "users",
    read("users").filter((u) => u.id !== userId)
  );
}

export function setReviewStatus(reviewId, status) {
  const reviews = read("reviews").map((r) =>
    String(r.id) === String(reviewId) ? { ...r, status } : r
  );
  return storage.set("reviews", reviews);
}

export function deleteReview(reviewId) {
  return storage.set(
    "reviews",
    read("reviews").filter((r) => String(r.id) !== String(reviewId))
  );
}

export function setMessageRead(messageId, isRead) {
  const messages = read("messages").map((m) =>
    String(m.id) === String(messageId) ? { ...m, read: isRead } : m
  );
  return storage.set("messages", messages);
}

export function deleteMessage(messageId) {
  return storage.set(
    "messages",
    read("messages").filter((m) => String(m.id) !== String(messageId))
  );
}

// ---------- تنظیمات: گزارش، پشتیبان، بازگردانی ----------

export function getStorageReport() {
  const encoder = new TextEncoder();
  return DATA_KEYS.map((key) => {
    let raw = null;
    try {
      raw = localStorage.getItem(PREFIX + key);
    } catch {
      raw = null;
    }
    let count = 0;
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        count = Array.isArray(parsed) ? parsed.length : 1;
      } catch {
        count = 0;
      }
    }
    return { key, count, bytes: raw ? encoder.encode(raw).length : 0 };
  });
}

// رمزها، تصویر پروفایل و محتوای رزومه‌ها در پشتیبان قرار نمی‌گیرند
export function exportAllData() {
  const data = {};
  DATA_KEYS.forEach((key) => {
    let value = storage.get(key, null);
    if (key === "users" && Array.isArray(value)) {
      value = value.map((user) => {
        const clean = { ...user };
        delete clean.passwordHash;
        delete clean.avatar;
        clean.resume = user.resume ? { name: user.resume.name, size: user.resume.size } : null;
        return clean;
      });
    }
    data[key] = value;
  });
  return JSON.stringify(
    { app: "karyab-demo", exportedAt: new Date().toISOString(), data },
    null,
    2
  );
}

export function restoreSampleData() {
  resetDemoData();
  conversationService.clear();
  storage.remove("payments");
}

export function clearAllSiteData() {
  [localStorage, sessionStorage].forEach((store) => {
    try {
      Object.keys(store)
        .filter((key) => key.startsWith(PREFIX))
        .forEach((key) => store.removeItem(key));
    } catch {
      /* ignore */
    }
  });
}