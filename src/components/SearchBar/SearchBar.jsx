import { Search } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { localized } from "../../utils/format.js";
import styles from "./SearchBar.module.css";

export default function SearchBar({
  query,
  categoryId,
  onQueryChange,
  onCategoryChange,
  onSubmit,
}) {
  const { t, lang } = useLanguage();
  const { categories } = useData();

  return (
    <form
      className={styles.bar}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
    >
      <label className={styles.field}>
        <Search size={20} aria-hidden="true" />
        <span className="sr-only">{t("search.keyword")}</span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t("search.placeholder")}
        />
      </label>

      <label className={styles.select}>
        <span className="sr-only">{t("search.category")}</span>
        <select value={categoryId} onChange={(e) => onCategoryChange(e.target.value)}>
          <option value="">{t("search.allCategories")}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {localized(c.name, lang)}
            </option>
          ))}
        </select>
      </label>

      <button type="submit" className={`btn btn-accent ${styles.submit}`}>
        {t("search.button")}
      </button>
    </form>
  );
}