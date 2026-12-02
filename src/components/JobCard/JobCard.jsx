import { Link } from "react-router-dom";
import { Building2, Clock, Wallet } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { formatNumber, localized } from "../../utils/format.js";
import styles from "./JobCard.module.css";

export default function JobCard({ job }) {
  const { t, lang, localePath } = useLanguage();
  const { getCategoryById } = useData();
  const category = getCategoryById(job.categoryId);

  return (
    <article className={styles.card}>
      <span className={styles.category}>{localized(category?.name, lang)}</span>

      <h3 className={styles.title}>{localized(job.title, lang)}</h3>

      <p className={styles.employer}>
        <Building2 size={16} aria-hidden="true" />
        {localized(job.employerName, lang)}
      </p>

      <p className={styles.desc}>{localized(job.description, lang)}</p>

      <ul className={styles.meta}>
        <li>
          <Wallet size={16} aria-hidden="true" />
          <span>
            {formatNumber(job.price, lang)} {t("common.toman")}
          </span>
        </li>
        <li>
          <Clock size={16} aria-hidden="true" />
          <span>{t("common.days", { count: formatNumber(job.durationDays, lang) })}</span>
        </li>
      </ul>

      <Link to={localePath(`/jobs/${job.id}`)} className={`btn btn-outline ${styles.button}`}>
        {t("common.viewDetails")}
      </Link>
    </article>
  );
}