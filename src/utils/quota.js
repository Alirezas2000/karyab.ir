export const FREE_LIMIT = 3;
export const ACTIVE_STATUSES = ["pending", "accepted"];

// سقف = سهمیه رایگان + درخواست‌های پلن‌های خریداری‌شده
// درخواست فعال = در انتظار بررسی یا پذیرفته‌شده (درخواست ردشده حساب نمی‌شود)
export function getQuota(user, requests) {
  const extra = Number(user?.extraRequests) || 0;
  const limit = FREE_LIMIT + extra;
  const used = requests.filter(
    (r) => r.freelancerId === user?.id && ACTIVE_STATUSES.includes(r.status)
  ).length;
  return { limit, used, remaining: Math.max(0, limit - used), extra };
}