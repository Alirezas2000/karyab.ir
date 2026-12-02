import { Link } from "react-router-dom";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import SearchBar from "../../../components/SearchBar/SearchBar.jsx";
import styles from "./Hero.module.css";

export default function Hero({ filters, onChange, onSearch }) {
  const { t, localePath } = useLanguage();

  return (
    <section className={styles.hero}>
      <div className={`container ${styles.inner}`}>
        <span className={styles.badge}>{t("hero.badge")}</span>
        <h1 className={styles.title}>{t("hero.title")}</h1>
        <p className={styles.subtitle}>{t("hero.subtitle")}</p>

        <div className={styles.search}>
          <SearchBar
            query={filters.query}
            categoryId={filters.categoryId}
            onQueryChange={(query) => onChange({ query })}
            onCategoryChange={(categoryId) => onChange({ categoryId })}
            onSubmit={onSearch}
          />
        </div>

        <div className={styles.actions}>
          <button type="button" className="btn btn-light" onClick={onSearch}>
            {t("hero.browse")}
          </button>
          <Link to={localePath("/register")} className={`btn ${styles.ghost}`}>
            {t("hero.register")}
          </Link>
        </div>

        <p className={styles.note}>{t("hero.demoNote")}</p>
      </div>
    </section>
  );
}