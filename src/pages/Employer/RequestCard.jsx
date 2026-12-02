import { Link } from "react-router-dom";
import { Check, X } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { formatDate, formatNumber, localized } from "../../utils/format.js";
import { getFullName, getInitial } from "../../utils/user.js";
import styles from "./RequestCard.module.css";

export default function RequestCard({ request, job, freelancer, onAccept, onReject }) {
  const { t, lang, localePath } = useLanguage();

  const name = freelancer
    ? getFullName(freelancer, lang)
    : t("employer.request.unknownFreelancer");
  const specialty = freelancer ? localized(freelancer.title, lang) : "";
  const pending = request.status === "pending";
  const taken = Boolean(
    job && job.status && job.status !== "open" && job.acceptedRequestId !== request.id
  );

  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <div className={styles.person}>
          <span className={styles.avatar}>
            {freelancer?.avatar ? <img src={freelancer.avatar} alt="" /> : getInitial(freelancer, lang)}
          </span>
          <div>
            <strong className={styles.name}>{name}</strong>
            {specialty && <span className={styles.specialty}>{specialty}</span>}
          </div>
        </div>
        <span className={`${styles.status} ${styles[request.status]}`}>
          {t(`proposals.status.${request.status}`)}
        </span>
      </div>

      <p className={styles.project}>
        <span>{t("employer.request.project")}:</span>{" "}
        {job ? (
          <Link to={localePath(`/jobs/${job.id}`)}>{localized(job.title, lang)}</Link>
        ) : (
          t("employer.request.unknownProject")
        )}
      </p>

      <p className={styles.message}>{localized(request.message, lang)}</p>

      <dl className={styles.meta}>
        <div>
          <dt>{t("employer.request.proposedPrice")}</dt>
          <dd>
            {formatNumber(request.price, lang)} {t("common.toman")}
          </dd>
        </div>
        <div>
          <dt>{t("employer.request.proposedDuration")}</dt>
          <dd>{t("common.days", { count: formatNumber(request.durationDays, lang) })}</dd>
        </div>
        {job && (
          <div>
            <dt>{t("employer.request.projectBudget")}</dt>
            <dd>
              {formatNumber(job.price, lang)} {t("common.toman")}
            </dd>
          </div>
        )}
        <div>
          <dt>{t("employer.request.sentAt")}</dt>
          <dd>{formatDate(request.createdAt, lang)}</dd>
        </div>
      </dl>

      {pending && (
        <>
          {taken && <p className={styles.hint}>{t("employer.request.jobTakenHint")}</p>}
          <div className={styles.actions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onAccept(request)}
              disabled={taken || !job}
            >
              <Check size={18} aria-hidden="true" />
              {t("employer.request.accept")}
            </button>
            <button type="button" className={`btn ${styles.reject}`} onClick={() => onReject(request)}>
              <X size={18} aria-hidden="true" />
              {t("employer.request.reject")}
            </button>
          </div>
        </>
      )}

      {request.status === "accepted" && (
        <p className={styles.chatNote}>{t("employer.request.chatCreated")}</p>
      )}
    </article>
  );
}