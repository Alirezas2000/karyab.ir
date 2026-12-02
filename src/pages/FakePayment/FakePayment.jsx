import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CircleCheck, ShieldAlert } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import { paymentService } from "../../services/dataService.js";
import { getQuota } from "../../utils/quota.js";
import { formatNumber, localized } from "../../utils/format.js";
import styles from "./FakePayment.module.css";

export default function FakePayment() {
  const { planId } = useParams();
  const { t, lang, localePath } = useLanguage();
  const { user, updateProfile } = useAuth();
  const { packages, requests } = useData();
  const toast = useToast();
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const plan = packages.find((p) => p.id === planId);

  if (!plan) {
    return (
      <section className="container" style={{ paddingBlock: "72px", textAlign: "center" }}>
        <h1>{t("payment.notFound")}</h1>
        <Link to={localePath("/pricing")} className="btn btn-primary">
          {t("payment.back")}
        </Link>
      </section>
    );
  }

  const planName = localized(plan.name, lang);
  const quota = getQuota(user, requests);

  const handlePay = () => {
    if (processing || result) return;
    setProcessing(true);

    // شبیه‌سازی زمان پردازش؛ هیچ پرداخت واقعی انجام نمی‌شود
    timerRef.current = setTimeout(() => {
      const extra = (Number(user.extraRequests) || 0) + plan.requests;
      const updated = updateProfile({ planId: plan.id, extraRequests: extra });
      if (!updated.ok) {
        setProcessing(false);
        toast.error(t("payment.error"));
        return;
      }
      const payment = paymentService.add({
        userId: user.id,
        planId: plan.id,
        amount: plan.price,
        requests: plan.requests,
      });
      setResult({ transactionNumber: payment.transactionNumber });
      setProcessing(false);
      toast.success(t("payment.successTitle"));
    }, 1200);
  };

  if (result) {
    return (
      <>
        <PageHeader title={t("payment.title")} />
        <section className="section">
          <div className="container">
            <div className={styles.success}>
              <span className={styles.successIcon}>
                <CircleCheck size={40} aria-hidden="true" />
              </span>
              <h2>{t("payment.successTitle")}</h2>
              <p>
                {t("payment.successText", {
                  plan: planName,
                  count: formatNumber(plan.requests, lang),
                })}
              </p>

              <dl className={styles.list}>
                <div>
                  <dt>{t("payment.transaction")}</dt>
                  <dd>
                    <bdi dir="ltr">{result.transactionNumber}</bdi>
                  </dd>
                </div>
                <div>
                  <dt>{t("payment.newRemaining")}</dt>
                  <dd>{formatNumber(quota.remaining, lang)}</dd>
                </div>
              </dl>

              <div className={styles.actions}>
                <Link to={localePath("/home")} className="btn btn-primary">
                  {t("payment.goJobs")}
                </Link>
                <Link to={localePath("/my-requests")} className="btn btn-outline">
                  {t("payment.goRequests")}
                </Link>
              </div>
              <p className={styles.fake}>{t("payment.fakeNotice")}</p>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader title={t("payment.title")} subtitle={t("payment.subtitle")} />
      <section className="section">
        <div className="container">
          <div className={styles.card}>
            <div className={styles.warning} role="note">
              <ShieldAlert size={22} aria-hidden="true" />
              <p>{t("payment.warning")}</p>
            </div>

            <h2 className={styles.heading}>{t("payment.summary")}</h2>
            <dl className={styles.list}>
              <div>
                <dt>{t("payment.plan")}</dt>
                <dd>{planName}</dd>
              </div>
              <div>
                <dt>{t("payment.requests")}</dt>
                <dd>{formatNumber(plan.requests, lang)}</dd>
              </div>
              <div className={styles.total}>
                <dt>{t("payment.total")}</dt>
                <dd>
                  {formatNumber(plan.price, lang)} {t("common.toman")}
                </dd>
              </div>
            </dl>

            <div className={styles.actions}>
              <button
                type="button"
                className="btn btn-accent"
                onClick={handlePay}
                disabled={processing}
              >
                {processing ? t("payment.processing") : t("payment.pay")}
              </button>
              <Link to={localePath("/pricing")} className="btn btn-outline">
                {t("payment.back")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}