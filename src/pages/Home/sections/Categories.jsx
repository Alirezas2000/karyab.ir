import { useMemo, useState } from "react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useData } from "../../../contexts/DataContext.jsx";
import SectionTitle from "../../../components/SectionTitle/SectionTitle.jsx";
import CategoryCard from "../../../components/CategoryCard/CategoryCard.jsx";
import styles from "./Categories.module.css";

const INITIAL_COUNT = 12;

export default function Categories({ activeId, onSelect }) {
  const { t } = useLanguage();
  const { categories, jobs } = useData();
  const [showAll, setShowAll] = useState(false);

  const counts = useMemo(() => {
    const map = {};
    jobs.forEach((j) => {
      map[j.categoryId] = (map[j.categoryId] || 0) + 1;
    });
    return map;
  }, [jobs]);

  const visible = showAll ? categories : categories.slice(0, INITIAL_COUNT);

  return (
    <section className="section">
      <div className="container">
        <SectionTitle title={t("categories.title")} subtitle={t("categories.subtitle")} />
        <div className={styles.grid}>
          {visible.map((c) => (
            <CategoryCard
              key={c.id}
              category={c}
              count={counts[c.id] || 0}
              active={activeId === c.id}
              onClick={() => onSelect(activeId === c.id ? "" : c.id)}
            />
          ))}
        </div>
        <div className={styles.more}>
          <button type="button" className="btn btn-outline" onClick={() => setShowAll((v) => !v)}>
            {showAll ? t("categories.showLess") : t("categories.showAll")}
          </button>
        </div>
      </div>
    </section>
  );
}