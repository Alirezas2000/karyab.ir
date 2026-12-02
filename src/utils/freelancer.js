export function parseSkills(text) {
  const list = String(text)
    .split(/[,،\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return [...new Set(list)];
}

// پروفایل زمانی کامل است که تخصص، دسته، مهارت و توضیحات داشته باشد
export function isFreelancerProfileComplete(user) {
  if (!user || user.role !== "freelancer") return false;
  const skillCount = user.skills?.fa?.length || user.skills?.en?.length || 0;
  return Boolean(user.title && user.categoryId && skillCount > 0 && user.bio);
}