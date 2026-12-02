import { useMemo } from "react";
import { Briefcase, Building2, Layers, Wallet } from "lucide-react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useData } from "../../../contexts/DataContext.jsx";
import { formatNumber } from "../../../utils/format.js";
import styles from "./Stats.module.css";

export default function Stats() {
  const { t, lang } = useLanguage();
  const { jobs, categories } = useData();

  const items = useMemo(() => {
    const employers = new Set(jobs.map((j) => j.employerId)).size;
    const budget = Math.round(jobs.reduce((sum, j) => sum + j.price, 0) / 1000000);
    return [
      { key: "jobs", value: jobs.length, Icon: Briefcase },
      { key: "categories", value: categories.length, Icon: Layers },
      { key: "employers", value: employers, Icon: Building2 },
      { key: "budget", value: budget, Icon: Wallet },
    ];
  }, [jobs, categories]);

  return (
    <section className={styles.stats} aria-label={t("stats.title")}>
      <div className={`container ${styles.grid}`}>
        {items.map(({ key, value, Icon }) => (
          <div key={key} className={styles.item}>
            <Icon size={28} aria-hidden="true" />
            <strong className={styles.value}>{formatNumber(value, lang)}</strong>
            <span className={styles.label}>{t(`stats.${key}`)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}