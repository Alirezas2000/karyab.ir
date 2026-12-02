import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { formatNumber, localized } from "../../utils/format.js";
import CategoryIcon from "./CategoryIcon.jsx";
import styles from "./CategoryCard.module.css";

export default function CategoryCard({ category, count, active, onClick }) {
  const { t, lang } = useLanguage();
  return (
    <button
      type="button"
      className={`${styles.card} ${active ? styles.active : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
      <span className={styles.icon}>
        <CategoryIcon name={category.icon} size={22} />
      </span>
      <span className={styles.text}>
        <span className={styles.name}>{localized(category.name, lang)}</span>
        <span className={styles.count}>
          {t("common.jobsCount", { count: formatNumber(count, lang) })}
        </span>
      </span>
    </button>
  );
}   