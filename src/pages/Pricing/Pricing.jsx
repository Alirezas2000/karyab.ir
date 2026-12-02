import { Link, useLocation } from "react-router-dom";
import { Check, Crown, Gem, Medal, Sparkles, TriangleAlert } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import { FREE_LIMIT, getQuota } from "../../utils/quota.js";
import { formatNumber, localized } from "../../utils/format.js";
import styles from "./Pricing.module.css";

const tierIcons = { bronze: Medal, gold: Crown, diamond: Gem };

export default function Pricing() {
  const { t, lang, localePath } = useLanguage();
  const { user } = useAuth();
  const { packages, requests } = useData();
  const location = useLocation();

  const isFreelancer = user?.role === "freelancer";
  const isEmployer = user?.role === "employer";
  const quota = isFreelancer ? getQuota(user, requests) : null;
  const activeId = isFreelancer ? user.planId || "free" : null;
  const activePlan = packages.find((p) => p.id === activeId);
  const buyAction = (pkg) => {
    if (isFreelancer) {
      return (
        <Link to={localePath(`/payment/${pkg.id}`)} className="btn btn-primary">
          {t("pricing.buy")}
        </Link>
      );
    }
    if (isEmployer) {
      return (
        <button type="button" className="btn btn-outline" disabled>
          {t("pricing.onlyFreelancers")}
        </button>
      );
    }
    return (
      <Link
        to={localePath("/login")}
        state={{ from: location.pathname }}
        className="btn btn-primary"
      >
        {t("pricing.loginToBuy")}
      </Link>
    );
  };

  return (
    <>
      <PageHeader title={t("pricing.title")} subtitle={t("pricing.subtitle")} />

      <section className="section">
        <div className="container">
          {quota && (
            <>
              {quota.remaining === 0 && (
                <div className={styles.banner} role="alert">
                  <TriangleAlert size={22} aria-hidden="true" />
                  <p>{t("pricing.quotaBanner")}</p>
                </div>
              )}
              <div className={styles.status}>
                <div>
                  <span>{t("pricing.activePlan")}</span>
                  <strong>
                    {activePlan ? localized(activePlan.name, lang) : t("pricing.free.name")}
                  </strong>
                </div>
                <div>
                  <span>{t("pricing.remaining")}</span>
                  <strong>
                    {t("pricing.remainingValue", {
                      remaining: formatNumber(quota.remaining, lang),
                      limit: formatNumber(quota.limit, lang),
                    })}
                  </strong>
                </div>
              </div>
            </>
          )}

          <div className={styles.grid}>
            <article
              className={`${styles.card} ${styles.free} ${
                activeId === "free" ? styles.current : ""
              }`}
            >
              <div className={styles.head}>
                <span className={styles.icon}>
                  <Sparkles size={24} aria-hidden="true" />
                </span>
                <h2>{t("pricing.free.name")}</h2>
              </div>
              <p className={styles.price}>
                <strong>{t("pricing.free.price")}</strong>
              </p>
              <ul className={styles.features}>
                <li>
                  <Check size={18} aria-hidden="true" />
                  {t("pricing.free.feature", { count: formatNumber(FREE_LIMIT, lang) })}
                </li>
              </ul>
              <div className={styles.action}>
                {activeId === "free" ? (
                  <span className={styles.badge}>{t("pricing.currentPlan")}</span>
                ) : (
                  <span className={styles.muted}>{t("pricing.free.note")}</span>
                )}
              </div>
            </article>

            {packages.map((pkg) => {
              const Icon = tierIcons[pkg.tier] || Medal;
              const perRequest = Math.round(pkg.price / pkg.requests);
              return (
                <article
                  key={pkg.id}
                  className={`${styles.card} ${styles[pkg.tier]} ${
                    activeId === pkg.id ? styles.current : ""
                  }`}
                >
                  {pkg.id === "gold" && (
                    <span className={styles.ribbon}>{t("pricing.recommended")}</span>
                  )}
                  <div className={styles.head}>
                    <span className={styles.icon}>
                      <Icon size={24} aria-hidden="true" />
                    </span>
                    <h2>{localized(pkg.name, lang)}</h2>
                  </div>
                  <p className={styles.price}>
                    <strong>{formatNumber(pkg.price, lang)}</strong>
                    <span>{t("common.toman")}</span>
                  </p>
                  <ul className={styles.features}>
                    <li>
                      <Check size={18} aria-hidden="true" />
                      {t("pricing.requestsCount", { count: formatNumber(pkg.requests, lang) })}
                    </li>
                    <li>
                      <Check size={18} aria-hidden="true" />
                      {t("pricing.perRequest", { price: formatNumber(perRequest, lang) })}
                    </li>
                    <li>
                      <Check size={18} aria-hidden="true" />
                      {t("pricing.noExpiry")}
                    </li>
                  </ul>
                  <div className={styles.action}>
                    {activeId === pkg.id && <span className={styles.badge}>{t("pricing.currentPlan")}</span>}
                    {buyAction(pkg)}
                  </div>
                </article>
              );
            })}
          </div>

          <p className={styles.note}>{t("pricing.demoNote")}</p>
        </div>
      </section>
    </>
  );
}