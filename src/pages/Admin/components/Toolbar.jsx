import { Search } from "lucide-react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { formatNumber } from "../../../utils/format.js";
import styles from "./Toolbar.module.css";

// filters: [{ id, label, value, onChange, options: [{ value, label }] }]
export default function Toolbar({
  query,
  onQuery,
  placeholder,
  filters = [],
  count,
  showReset,
  onReset,
}) {
  const { t, lang } = useLanguage();

  return (
    <div className={`a-card ${styles.bar}`}>
      <div className={styles.search}>
        <label htmlFor="admin-search" className="sr-only">
          {t("admin.common.searchLabel")}
        </label>
        <Search size={18} aria-hidden="true" className={styles.icon} />
        <input
          id="admin-search"
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
        />
      </div>

      {filters.map((filter) => (
        <label key={filter.id} className={styles.filter}>
          <span>{filter.label}</span>
          <select value={filter.value} onChange={(e) => filter.onChange(e.target.value)}>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      ))}

      <div className={styles.meta}>
        <span>{t("admin.common.results", { count: formatNumber(count, lang) })}</span>
        {showReset && (
          <button type="button" className="a-btn a-btn-outline a-btn-sm" onClick={onReset}>
            {t("admin.common.clearFilters")}
          </button>
        )}
      </div>
    </div>
  );
}