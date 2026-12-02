    import { useEffect, useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useData } from "../../../contexts/DataContext.jsx";
import SectionTitle from "../../../components/SectionTitle/SectionTitle.jsx";
import JobCard from "../../../components/JobCard/JobCard.jsx";
import { PRICE_RANGES, SORT_OPTIONS, filterJobs, sortJobs } from "../../../utils/jobFilters.js";
import { formatNumber, localized } from "../../../utils/format.js";
import styles from "./LatestJobs.module.css";

const PAGE_SIZE = 6;

export default function LatestJobs({ filters, onChange, onReset }) {
  const { t, lang } = useLanguage();
  const { jobs, categories, getCategoryById } = useData();
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [filters.query, filters.categoryId, filters.priceRange, filters.sort]);

  const results = useMemo(
    () => sortJobs(filterJobs(jobs, filters, getCategoryById), filters.sort),
    [jobs, filters, getCategoryById]
  );

  const hasFilters = Boolean(filters.query || filters.categoryId || filters.priceRange !== "all");

  return (
    <section id="jobs" className="section section-white">
      <div className="container">
        <SectionTitle title={t("jobs.title")} subtitle={t("jobs.subtitle")} />

        <div className={styles.filters}>
          <label className={styles.control}>
            <span>{t("search.category")}</span>
            <select
              value={filters.categoryId}
              onChange={(e) => onChange({ categoryId: e.target.value })}
            >
              <option value="">{t("search.allCategories")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {localized(c.name, lang)}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.control}>
            <span>{t("jobs.price")}</span>
            <select
              value={filters.priceRange}
              onChange={(e) => onChange({ priceRange: e.target.value })}
            >
              {Object.keys(PRICE_RANGES).map((key) => (
                <option key={key} value={key}>
                  {t(`jobs.priceOptions.${key}`)}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.control}>
            <span>{t("jobs.sort")}</span>
            <select value={filters.sort} onChange={(e) => onChange({ sort: e.target.value })}>
              {SORT_OPTIONS.map((key) => (
                <option key={key} value={key}>
                  {t(`jobs.sortOptions.${key}`)}
                </option>
              ))}
            </select>
          </label>

          {hasFilters && (
            <button type="button" className={`btn btn-outline ${styles.reset}`} onClick={onReset}>
              {t("common.reset")}
            </button>
          )}
        </div>

        <p className={styles.count} aria-live="polite">
          {t("jobs.results", { count: formatNumber(results.length, lang) })}
        </p>

        {results.length === 0 ? (
          <div className={styles.empty}>
            <SearchX size={44} aria-hidden="true" />
            <h3>{t("jobs.empty")}</h3>
            <p>{t("jobs.emptyHint")}</p>
          </div>
        ) : (
          <>
            <div className={styles.grid}>
              {results.slice(0, visible).map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
            {visible < results.length && (
              <div className={styles.more}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setVisible((v) => v + PAGE_SIZE)}
                >
                  {t("common.showMore")}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
