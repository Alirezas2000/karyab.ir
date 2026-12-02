import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { formatNumber } from "../../../utils/format.js";
import { monthLabel } from "./chartUtils.js";
import styles from "./ChartBox.module.css";

export default function ActivityChart({ data }) {
  const { t, lang, dir } = useLanguage();

  if (data.length === 0) return <p className={styles.empty}>{t("admin.dashboard.charts.empty")}</p>;

  const rows = data.map((item) => ({
    label: monthLabel(item.month, lang),
    projects: item.projects,
    proposals: item.proposals,
  }));

  return (
    <div className={styles.box} dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11 }}
            tickFormatter={(value) => formatNumber(value, lang)}
          />
          <Tooltip
            contentStyle={{ direction: dir, borderRadius: 10, border: "1px solid #e3e8f0" }}
            formatter={(value) => formatNumber(value, lang)}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar
            dataKey="projects"
            name={t("admin.stats.charts.projectsSeries")}
            fill="#2563eb"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="proposals"
            name={t("admin.stats.charts.proposalsSeries")}
            fill="#f59e0b"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}