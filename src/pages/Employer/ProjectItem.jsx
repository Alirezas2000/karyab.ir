import { Link } from "react-router-dom";
import { CircleCheck, Clock, Inbox, Wallet } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { formatDate, formatNumber, localized } from "../../utils/format.js";
import styles from "./ProjectItem.module.css";

export default function ProjectItem({ job, category, pendingCount, totalCount, onComplete }) {
  const { t, lang, localePath } = useLanguage();
  const status = job.status || "open";

  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <div>
          {category && <span className={styles.category}>{localized(category.name, lang)}</span>}
          <h3 className={styles.title}>{localized(job.title, lang)}</h3>
        </div>
        <span className={`${styles.status} ${styles[status]}`}>
          {t(`employer.projectStatus.${status}`)}
        </span>
      </div>
      {job.moderation === "rejected" && (
        <p className={styles.rejectedNote}>{t("admin.moderation.rejectedNote")}</p>
      )}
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
        <li>
          <Inbox size={16} aria-hidden="true" />
          <span>
            {t("employer.project.requests", {
              pending: formatNumber(pendingCount, lang),
              total: formatNumber(totalCount, lang),
            })}
          </span>
        </li>
      </ul>

      <p className={styles.date}>
        {t("employer.project.published")}: {formatDate(job.publishedAt, lang)}
      </p>

      <div className={styles.actions}>
        <Link to={localePath(`/jobs/${job.id}`)} className="btn btn-outline">
          {t("employer.project.viewJob")}
        </Link>
        {status === "open" && pendingCount > 0 && (
          <Link to={`${localePath("/employer")}?tab=received`} className="btn btn-primary">
            {t("employer.project.viewRequests")}
          </Link>
        )}
        {status === "inProgress" && (
          <button type="button" className="btn btn-accent" onClick={() => onComplete(job)}>
            <CircleCheck size={18} aria-hidden="true" />
            {t("employer.project.complete")}
          </button>
        )}
      </div>
    </article>
  );
}