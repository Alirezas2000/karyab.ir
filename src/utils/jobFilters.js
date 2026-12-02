export const PRICE_RANGES = {
  all: [0, Infinity],
  under5: [0, 5000000],
  from5to15: [5000000, 15000000],
  from15to30: [15000000, 30000000],
  over30: [30000000, Infinity],
};

export const SORT_OPTIONS = ["newest", "priceHigh", "priceLow", "durationShort"];

export function normalizeText(value) {
  return String(value ?? "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .toLowerCase()
    .trim();
}

function buildHaystack(job, category) {
  const parts = [
    job.title?.fa, job.title?.en,
    job.description?.fa, job.description?.en,
    job.employerName?.fa, job.employerName?.en,
    ...(job.skills?.fa || []),
    ...(job.skills?.en || []),
    category?.name?.fa, category?.name?.en,
  ];
  return normalizeText(parts.join(" "));
}

export function filterJobs(jobs, filters, getCategoryById) {
  const query = normalizeText(filters.query);
  const [min, max] = PRICE_RANGES[filters.priceRange] || PRICE_RANGES.all;

  return jobs.filter((job) => {
    if (filters.categoryId && job.categoryId !== filters.categoryId) return false;
    if (job.price < min || job.price >= max) return false;
    if (query) {
      const haystack = buildHaystack(job, getCategoryById(job.categoryId));
      if (!query.split(/\s+/).every((word) => haystack.includes(word))) return false;
    }
    return true;
  });
}

export function sortJobs(jobs, sort) {
  const list = [...jobs];
  switch (sort) {
    case "priceHigh":
      return list.sort((a, b) => b.price - a.price);
    case "priceLow":
      return list.sort((a, b) => a.price - b.price);
    case "durationShort":
      return list.sort((a, b) => a.durationDays - b.durationDays);
    case "newest":
    default:
      return list.sort(
        (a, b) =>
          String(b.publishedAt).localeCompare(String(a.publishedAt)) ||
          Number(b.id) - Number(a.id)
      );
  }
}