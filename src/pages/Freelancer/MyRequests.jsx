import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Inbox } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import { getQuota } from "../../utils/quota.js";
import { formatDate, formatNumber, localized } from "../../utils/format.js";
import styles from "./MyRequests.module.css";

export default function MyRequests() {
  const { t, lang, localePath } = useLanguage();
  const { user } = useAuth();
  const { requests, packages, getJobById } = useData();

  const mine = useMemo(
    () =>
      requests
        .filter((r) => r.freelancerId === user.id)
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    [requests, user.id]
  );

  const quota = getQuota(user, requests);
  const activePlan = packages.find((p) => p.id === user.planId);

  return (
    <>
      <PageHeader title={t("proposals.my.title")} subtitle={t("proposals.my.subtitle")} />

      <section className="section">
        <div className="container">
          <div className={styles.summary}>
            <div>
              <span>{t("proposals.my.activePlan")}</span>
              <strong>{activePlan ? localized(activePlan.name, lang) : t("pricing.free.name")}</strong>
            </div>
            <div>
              <span>{t("proposals.my.quotaTitle")}</span>
              <strong>
                {t("proposals.my.quotaUsage", {
                  used: formatNumber(quota.used, lang),
                  limit: formatNumber(quota.limit, lang),
                })}
              </strong>
            </div>
            <Link to={localePath("/pricing")} className="btn btn-accent">
              {t("proposals.my.buyMore")}
            </Link>
          </div>
          <p className={styles.hint}>{t("proposals.my.note")}</p>

          {mine.length === 0 ? (
            <div className={styles.empty}>
              <Inbox size={44} aria-hidden="true" />
              <h2>{t("proposals.my.empty")}</h2>
              <Link to={localePath("/home")} className="btn btn-primary">
                {t("proposals.my.browse")}
              </Link>
            </div>
          ) : (
            <ul className={styles.list}>
              {mine.map((request) => {
                const job = getJobById(request.jobId);
                const conversation = conversations.find((c) => String(c.requestId) === String(request.id));
                return (
                  <li key={request.id} className={styles.item}>
                    <div className={styles.top}>
                      <h3>
                        {job ? (
                          <Link to={localePath(`/jobs/${job.id}`)}>{localized(job.title, lang)}</Link>
                        ) : (
                          t("proposals.my.deletedJob")
                        )}
                      </h3>
                      <span className={`${styles.status} ${styles[request.status]}`}>
                        {t(`proposals.status.${request.status}`)}
                      </span>
                    </div>
                    {job && <p className={styles.employer}>{localized(job.employerName, lang)}</p>}
                    <p className={styles.message}>{localized(request.message, lang)}</p>
                    <dl className={styles.meta}>
                      <div>
                        <dt>{t("proposals.my.price")}</dt>
                        <dd>
                          {formatNumber(request.price, lang)} {t("common.toman")}
                        </dd>
                      </div>
                      <div>
                        <dt>{t("proposals.my.duration")}</dt>
                        <dd>{t("common.days", { count: formatNumber(request.durationDays, lang) })}</dd>
                      </div>
                      <div>
                        <dt>{t("proposals.my.sentAt")}</dt>
                        <dd>{formatDate(request.createdAt, lang)}</dd>
                      </div>
                    </dl>
                    {conversation && (
  <Link
    to={localePath(`/chat/${conversation.id}`)}
    className={`btn btn-primary ${styles.chatLink}`}
  >
    {t("chat.openChat")}
  </Link>
)}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}