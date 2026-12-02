import { useMemo } from "react";
import { Handshake, MessagesSquare, Percent, Send, Wallet, Briefcase } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { packageService } from "../../services/dataService.js";
import { buildDetailedStats } from "../../services/adminService.js";
import { formatNumber, localized } from "../../utils/format.js";
import { getDisplayName, getFullName } from "../../utils/user.js";
import StatCard from "./components/StatCard.jsx";
import DonutChart from "./components/DonutChart.jsx";
import ActivityChart from "./components/ActivityChart.jsx";
import styles from "./StatsPage.module.css";

const PLAN_COLORS = { bronze: "#d97706", gold: "#f59e0b", diamond: "#7c3aed" };

export default function StatsPage() {
  const { t, lang } = useLanguage();
  const stats = useMemo(() => buildDetailedStats(), []);
  const fmt = (value) => formatNumber(value, lang);
  const toman = t("common.toman");

  const cards = [
    { key: "avgBudget", value: fmt(stats.avgBudget), unit: toman, Icon: Briefcase, tone: "amber" },
    { key: "totalBudget", value: fmt(stats.totalBudget), unit: toman, Icon: Wallet, tone: "violet" },
    { key: "avgProposal", value: fmt(stats.avgProposal), unit: toman, Icon: Send, tone: "sky" },
    {
      key: "acceptRate",
      value: t("admin.stats.percent", { value: fmt(stats.acceptRate) }),
      Icon: Percent,
      tone: "green",
    },
    { key: "chats", value: fmt(stats.chats), Icon: MessagesSquare, tone: "indigo" },
    { key: "agreements", value: fmt(stats.agreements), Icon: Handshake, tone: "teal" },
  ];

  const roleData = [
    { key: "employer", label: t("roles.employer"), value: stats.usersByRole.employer, color: "#4f46e5" },
    { key: "freelancer", label: t("roles.freelancer"), value: stats.usersByRole.freelancer, color: "#0d9488" },
  ];

  const maxPlan = Math.max(1, ...stats.revenueByPlan.map((item) => item.amount));

  return (
    <div>
      <h1 className="a-page-title">{t("admin.nav.stats")}</h1>
      <p className="a-page-sub">{t("admin.stats.subtitle")}</p>

      <section className={styles.cards}>
        {cards.map(({ key, value, unit, Icon, tone }) => (
          <StatCard
            key={key}
            label={t(`admin.stats.cards.${key}`)}
            value={value}
            unit={unit}
            Icon={Icon}
            tone={tone}
          />
        ))}
      </section>

      <section className={styles.grid}>
        <article className={`a-card ${styles.panel}`}>
          <h2>{t("admin.stats.charts.usersByRole")}</h2>
          <DonutChart
            data={roleData}
            totalLabel={t("admin.dashboard.charts.total")}
            emptyText={t("admin.dashboard.charts.empty")}
            formatValue={fmt}
          />
        </article>

        <article className={`a-card ${styles.panel}`}>
          <h2>{t("admin.stats.charts.revenueByPlan")}</h2>
          {stats.revenueByPlan.length === 0 ? (
            <p className={styles.empty}>{t("admin.dashboard.charts.empty")}</p>
          ) : (
            <ul className={styles.bars}>
              {stats.revenueByPlan.map((item) => {
                const plan = packageService.getById(item.planId);
                return (
                  <li key={item.planId}>
                    <div className={styles.barHead}>
                      <strong>{plan ? localized(plan.name, lang) : item.planId}</strong>
                      <span>
                        {t("admin.stats.charts.purchases", { count: fmt(item.count) })}
                        {" — "}
                        {fmt(item.amount)} {toman}
                      </span>
                    </div>
                    <div className={styles.track}>
                      <div
                        className={styles.fill}
                        style={{
                          width: `${(item.amount / maxPlan) * 100}%`,
                          background: PLAN_COLORS[item.planId] || "#2563eb",
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </article>

        <article className={`a-card ${styles.panel} ${styles.wide}`}>
          <h2>{t("admin.stats.charts.activity")}</h2>
          <p>{t("admin.stats.charts.activitySub")}</p>
          <ActivityChart data={stats.activityByMonth} />
        </article>

        <article className={`a-card ${styles.panel}`}>
          <h2>{t("admin.stats.top.employers")}</h2>
          <p>{t("admin.stats.top.employersSub")}</p>
          <ol className={styles.ranked}>
            {stats.topEmployers.map((item, index) => (
              <li key={item.id}>
                <span className={styles.rank}>{fmt(index + 1)}</span>
                <span className={styles.name}>
                  {item.user
                    ? getDisplayName(item.user, lang)
                    : localized(item.fallbackName, lang) || t("admin.common.deletedUser")}
                </span>
                <strong>{t("admin.stats.top.projectsUnit", { count: fmt(item.count) })}</strong>
              </li>
            ))}
          </ol>
        </article>

        <article className={`a-card ${styles.panel}`}>
          <h2>{t("admin.stats.top.freelancers")}</h2>
          <p>{t("admin.stats.top.freelancersSub")}</p>
          <ol className={styles.ranked}>
            {stats.topFreelancers.map((item, index) => (
              <li key={item.id}>
                <span className={styles.rank}>{fmt(index + 1)}</span>
                <span className={styles.name}>
                  {item.user ? getFullName(item.user, lang) : t("admin.common.deletedUser")}
                </span>
                <strong>{t("admin.stats.top.requestsUnit", { count: fmt(item.count) })}</strong>
              </li>
            ))}
          </ol>
        </article>
      </section>
    </div>
  );
}