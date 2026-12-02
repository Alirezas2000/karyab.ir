import { normalizeText } from "./jobFilters.js";

function skillSet(skills) {
  const list = Array.isArray(skills)
    ? skills
    : [...(skills?.fa || []), ...(skills?.en || [])];
  return new Set(list.map(normalizeText).filter(Boolean));
}

// دسته یکسان ۳ امتیاز، هر مهارت مشترک ۱ امتیاز
export function scoreJobForUser(job, user) {
  let score = 0;
  if (user.categoryId && job.categoryId === user.categoryId) score += 3;
  const userSkills = skillSet(user.skills);
  skillSet(job.skills).forEach((skill) => {
    if (userSkills.has(skill)) score += 1;
  });
  return score;
}

export function getRecommendedJobs(jobs, user, limit = 3) {
  return jobs
    .map((job) => ({ job, score: scoreJobForUser(job, user) }))
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        String(b.job.publishedAt).localeCompare(String(a.job.publishedAt))
    )
    .slice(0, limit)
    .map((item) => item.job);
}