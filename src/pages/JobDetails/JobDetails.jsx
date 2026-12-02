import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  CircleCheck,
  Clock,
  Send,
  Tag,
  Wallet,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import JobCard from "../../components/JobCard/JobCard.jsx";
import ApplyModal from "./ApplyModal.jsx";
import { getQuota } from "../../utils/quota.js";
import { formatDate, formatNumber, localized } from "../../utils/format.js";
import styles from "./JobDetails.module.css";

function getSkills(job, lang) {
  if (Array.isArray(job.skills)) return job.skills;
  return job.skills?.[lang] ?? job.skills?.fa ?? [];
}

export default function JobDetails() {
  const { id } = useParams();
  const { t, lang, dir, localePath } = useLanguage();
  const { user } = useAuth();
  const { jobs, requests, getJobById, getCategoryById } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [applyOpen, setApplyOpen] = useState(false);

 const foundJob = getJobById(id);
const job = foundJob && foundJob.moderation !== "rejected" ? foundJob : null;
  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;

  const isFreelancer = user?.role === "freelancer";
  const quota = isFreelancer ? getQuota(user, requests) : null;
  const myRequest =
    isFreelancer && job
      ? requests.find((r) => String(r.jobId) === String(job.id) && r.freelancerId === user.id)
      : null;

  const similar = useMemo(() => {
    if (!job) return [];
    const sameCategory = jobs.filter((j) => j.id !== job.id && j.categoryId === job.categoryId);
    const others = jobs
      .filter((j) => j.id !== job.id && j.categoryId !== job.categoryId)
      .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
    return [...sameCategory, ...others].slice(0, 3);
  }, [jobs, job]);

  if (!job) {
    return (
      <section className="container" style={{ paddingBlock: "72px", textAlign: "center" }}>
        <h1>{t("jobDetails.notFound")}</h1>
        <Link to={localePath("/home")} className="btn btn-primary">
          {t("jobDetails.back")}
        </Link>
      </section>
    );
  }

  const category = getCategoryById(job.categoryId);
  const skills = getSkills(job, lang);
  const terms = localized(job.terms, lang);

  const handleApply = () => {
    if (job.status && job.status !== "open") {
  toast.info(t("employer.jobClosed"));
  return;
}
    if (!user) {
      navigate(localePath("/login"), { state: { from: location.pathname } });
      return;
    }
    if (!isFreelancer) {
      toast.info(t("proposals.onlyFreelancers"));
      return;
    }
    if (quota.remaining <= 0) {
      toast.error(t("proposals.quotaEnded"));
      navigate(localePath("/pricing"));
      return;
    }
    setApplyOpen(true);
  };

  return (
    <section className="section">
      <div className="container">
        <Link to={localePath("/home")} className={styles.back}>
          <BackIcon size={18} aria-hidden="true" />
          {t("jobDetails.back")}
        </Link>

        <div className={styles.layout}>
          <article className={styles.main}>
            {category && <span className={styles.badge}>{localized(category.name, lang)}</span>}
            <h1 className={styles.title}>{localized(job.title, lang)}</h1>
            <p className={styles.employer}>
              <Building2 size={18} aria-hidden="true" />
              {localized(job.employerName, lang)}
            </p>

            <h2 className={styles.heading}>{t("jobDetails.description")}</h2>
            <p>{localized(job.description, lang)}</p>

            {skills.length > 0 && (
              <>
                <h2 className={styles.heading}>{t("jobDetails.skills")}</h2>
                <ul className={styles.skills}>
                  {skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </>
            )}

            {terms && (
              <>
                <h2 className={styles.heading}>{t("jobDetails.terms")}</h2>
                <p>{terms}</p>
              </>
            )}
          </article>

          <aside className={styles.aside}>
            <h2 className={styles.asideTitle}>{t("jobDetails.summary")}</h2>
            <dl className={styles.list}>
              <div>
                <dt>
                  <Wallet size={18} aria-hidden="true" />
                  {t("jobDetails.price")}
                </dt>
                <dd>
                  {formatNumber(job.price, lang)} {t("common.toman")}
                </dd>
              </div>
              <div>
                <dt>
                  <Clock size={18} aria-hidden="true" />
                  {t("jobDetails.duration")}
                </dt>
                <dd>{t("common.days", { count: formatNumber(job.durationDays, lang) })}</dd>
              </div>
              <div>
                <dt>
                  <CalendarDays size={18} aria-hidden="true" />
                  {t("jobDetails.published")}
                </dt>
                <dd>{formatDate(job.publishedAt, lang)}</dd>
              </div>
              <div>
                <dt>
                  <Tag size={18} aria-hidden="true" />
                  {t("jobDetails.category")}
                </dt>
                <dd>{localized(category?.name, lang)}</dd>
              </div>
            </dl>

            {myRequest ? (
              <div className={styles.sent}>
                <CircleCheck size={22} aria-hidden="true" />
                <strong>{t("proposals.alreadySent")}</strong>
                <span>
                  {t("proposals.statusLine", {
                    status: t(`proposals.status.${myRequest.status}`),
                  })}
                </span>
                <Link to={localePath("/my-requests")}>{t("proposals.my.nav")}</Link>
              </div>
            ) : (
              <button
                type="button"
                className={`btn btn-accent ${styles.apply}`}
                onClick={handleApply}
              >
                <Send size={18} aria-hidden="true" />
                {t("jobDetails.apply")}
              </button>
            )}

            {quota && (
              <p className={styles.quota}>
                {t("proposals.quotaLeft", { count: formatNumber(quota.remaining, lang) })}
              </p>
            )}
          </aside>
        </div>

        {similar.length > 0 && (
          <div className={styles.similar}>
            <h2>{t("jobDetails.similar")}</h2>
            <div className={styles.grid}>
              {similar.map((item) => (
                <JobCard key={item.id} job={item} />
              ))}
            </div>
          </div>
        )}
      </div>

      {applyOpen && <ApplyModal job={job} onClose={() => setApplyOpen(false)} />}
    </section>
  );
}