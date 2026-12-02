import { Link, useParams } from "react-router-dom";
import { Handshake, ShieldAlert } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import { conversationService } from "../../services/conversationService.js";
import { userService } from "../../services/dataService.js";
import { formatDate, formatNumber, localized } from "../../utils/format.js";
import { getDisplayName, getFullName } from "../../utils/user.js";
import styles from "./Prepayment.module.css";

const SAMPLE_PERCENT = 30;

export default function Prepayment() {
  const { id } = useParams();
  const { t, lang, localePath } = useLanguage();
  const { user } = useAuth();
  const { getJobById } = useData();

  const conversation = conversationService.getById(id);
  const allowed =
    conversation && (conversation.employerId === user.id || conversation.freelancerId === user.id);

  if (!allowed) {
    return (
      <section className="container" style={{ paddingBlock: "72px", textAlign: "center" }}>
        <h1>{t("chat.prepay.notFound")}</h1>
        <Link to={localePath("/chat")} className="btn btn-primary">
          {t("chat.prepay.goChat")}
        </Link>
      </section>
    );
  }

  const agreement = conversation.agreement || { status: "none" };
  const chatPath = localePath(`/chat/${conversation.id}`);

  if (agreement.status !== "agreed") {
    return (
      <>
        <PageHeader title={t("chat.prepay.title")} subtitle={t("chat.prepay.subtitle")} />
        <section className="section">
          <div className="container">
            <div className={styles.card}>
              <p className={styles.pending}>{t("chat.prepay.notAgreed")}</p>
              <Link to={chatPath} className="btn btn-primary">
                {t("chat.prepay.goChat")}
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const job = getJobById(conversation.jobId);
  const employer = userService.getById(conversation.employerId);
  const freelancer = userService.getById(conversation.freelancerId);
  const sample = Math.round(agreement.amount * (SAMPLE_PERCENT / 100));

  return (
    <>
      <PageHeader title={t("chat.prepay.title")} subtitle={t("chat.prepay.subtitle")} />

      <section className="section">
        <div className="container">
          <div className={styles.card}>
            <div className={styles.warning} role="note">
              <ShieldAlert size={22} aria-hidden="true" />
              <div>
                <p>{t("chat.prepay.notice")}</p>
                <p>{t("chat.prepay.noCard")}</p>
              </div>
            </div>

            <div className={styles.status}>
              <Handshake size={22} aria-hidden="true" />
              <span>{t("chat.prepay.statusAgreed")}</span>
            </div>

            <dl className={styles.list}>
              <div>
                <dt>{t("chat.prepay.project")}</dt>
                <dd>
                  {job ? (
                    <Link to={localePath(`/jobs/${job.id}`)}>{localized(job.title, lang)}</Link>
                  ) : (
                    t("employer.request.unknownProject")
                  )}
                </dd>
              </div>
              <div>
                <dt>{t("chat.prepay.employer")}</dt>
                <dd>{employer ? getDisplayName(employer, lang) : t("chat.unknownUser")}</dd>
              </div>
              <div>
                <dt>{t("chat.prepay.freelancer")}</dt>
                <dd>{freelancer ? getFullName(freelancer, lang) : t("chat.unknownUser")}</dd>
              </div>
              <div className={styles.total}>
                <dt>{t("chat.prepay.agreedAmount")}</dt>
                <dd>
                  {formatNumber(agreement.amount, lang)} {t("common.toman")}
                </dd>
              </div>
              <div>
                <dt>{t("chat.prepay.agreementStatus")}</dt>
                <dd>{t("chat.prepay.statusAgreed")}</dd>
              </div>
              {agreement.agreedAt && (
                <div>
                  <dt>{t("chat.prepay.agreedAt")}</dt>
                  <dd>{formatDate(agreement.agreedAt, lang)}</dd>
                </div>
              )}
              <div>
                <dt>
                  {t("chat.prepay.sample", { percent: formatNumber(SAMPLE_PERCENT, lang) })}
                </dt>
                <dd>
                  {formatNumber(sample, lang)} {t("common.toman")}
                </dd>
              </div>
            </dl>

            <p className={styles.sampleNote}>{t("chat.prepay.sampleNote")}</p>

            <Link to={chatPath} className="btn btn-primary">
              {t("chat.prepay.goChat")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}