import { useMemo } from "react";
import {
  Briefcase,
  Building2,
  CircleCheck,
  Laptop,
  Send,
  Users,
  Wallet,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAdminAuth } from "../../contexts/AdminAuthContext.jsx";
import { categoryService } from "../../services/dataService.js";
import { buildAdminStats } from "../../services/adminService.js";
import { formatNumber, localized } from "../../utils/format.js";
import StatCard from "./components/StatCard.jsx";
import DonutChart from "./components/DonutChart.jsx";
import RevenueChart from "./components/RevenueChart.jsx";
import CategoryChart from "./components/CategoryChart.jsx";
import styles from "./Dashboard.module.css";

const PROJECT_COLORS = { open: "#2563eb", inProgress: "#f59e0b", completed: "#16a34a" };
const REQUEST_COLORS = { pending: "#f59e0b", accepted: "#16a34a", rejected: "#dc2626" };

export default function Dashboard() {
  const { t, lang } = useLanguage();
  const { admin } = useAdminAuth();

  // آمار هر بار که صفحه باز می‌شود تازه از حافظه مرورگر خوانده می‌شود
  const stats = useMemo(() => buildAdminStats(), []);
  const fmt = (value) => formatNumber(value, lang);

  const categoryData = useMemo(
    () =>
      stats.projectsByCategory.map(({ id, count }) => ({
        name: String(localized(categoryService.getById(id)?.name, lang) || id),
        count,
      })),
    [stats, lang]
  );

  const { totals } = stats;
  const cards = [
    { key: "users", value: totals.users, Icon: Users, tone: "blue" },
    { key: "employers", value: totals.employers, Icon: Building2, tone: "indigo" },
    { key: "freelancers", value: totals.freelancers, Icon: Laptop, tone: "teal" },
    { key: "projects", value: totals.projects, Icon: Briefcase, tone: "amber" },
    { key: "requests", value: totals.requests, Icon: Send, tone: "sky" },
    { key: "completed", value: totals.completed, Icon: CircleCheck, tone: "green" },
  ];

  const projectData = ["open", "inProgress", "completed"].map((key) => ({
    key,
    label: t(`admin.dashboard.status.${key}`),
    value: stats.projectsByStatus[key],
    color: PROJECT_COLORS[key],
  }));

  const requestData = ["pending", "accepted", "rejected"].map((key) => ({
    key,
    label: t(`admin.dashboard.status.${key}`),
    value: stats.requestsByStatus[key],
    color: REQUEST_COLORS[key],
  }));

  return (
    <div>
      <h1 className="a-page-title">{t("admin.dashboard.title")}</h1>
      <p className="a-page-sub">
        {t("admin.dashboard.welcome", { name: localized(admin?.displayName, lang) })}
        {" — "}
        {t("admin.dashboard.subtitle")}
      </p>

      <section className={styles.cards} aria-label={t("admin.dashboard.title")}>
        {cards.map(({ key, value, Icon, tone }) => (
          <StatCard
            key={key}
            label={t(`admin.dashboard.cards.${key}`)}
            value={fmt(value)}
            Icon={Icon}
            tone={tone}
          />
        ))}
        <StatCard
          label={t("admin.dashboard.cards.revenue")}
          value={fmt(totals.revenue)}
          unit={t("common.toman")}
          hint={t("admin.dashboard.revenueHint")}
          Icon={Wallet}
          tone="violet"
        />
      </section>

      <section className={styles.charts}>
        <article className={`a-card ${styles.panel} ${styles.wide}`}>
          <h2>{t("admin.dashboard.charts.revenueTitle")}</h2>
          <p>{t("admin.dashboard.charts.revenueSub")}</p>
          <RevenueChart data={stats.revenueByMonth} />
        </article>

        <article className={`a-card ${styles.panel}`}>
          <h2>{t("admin.dashboard.charts.projectsStatusTitle")}</h2>
          <DonutChart
            data={projectData}
            totalLabel={t("admin.dashboard.charts.total")}
            emptyText={t("admin.dashboard.charts.empty")}
            formatValue={fmt}
          />
        </article>

        <article className={`a-card ${styles.panel}`}>
          <h2>{t("admin.dashboard.charts.requestsStatusTitle")}</h2>
          <DonutChart
            data={requestData}
            totalLabel={t("admin.dashboard.charts.total")}
            emptyText={t("admin.dashboard.charts.empty")}
            formatValue={fmt}
          />
        </article>

        <article className={`a-card ${styles.panel} ${styles.wide}`}>
          <h2>{t("admin.dashboard.charts.categoriesTitle")}</h2>
          <p>{t("admin.dashboard.charts.categoriesSub")}</p>
          <CategoryChart data={categoryData} />
        </article>
      </section>
    </div>
  );
}