import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { formatNumber } from "../../../utils/format.js";
import styles from "./ChartBox.module.css";

function monthLabel(key, lang) {
  const [year, month] = key.split("-").map(Number);
  const locale = lang === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(locale, { month: "short", year: "2-digit" }).format(
    new Date(year, month - 1, 15)
  );
}

export default function RevenueChart({ data }) {
  const { t, lang, dir } = useLanguage();

  if (data.length === 0) return <p className={styles.empty}>{t("admin.dashboard.charts.empty")}</p>;

  const rows = data.map((item) => ({ label: monthLabel(item.month, lang), amount: item.amount }));

  return (
    <div className={styles.box} dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="adminRevenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.32} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
          <YAxis
            width={84}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11 }}
            tickFormatter={(value) => formatNumber(value, lang)}
          />
          <Tooltip
            contentStyle={{ direction: dir, borderRadius: 10, border: "1px solid #e3e8f0" }}
            formatter={(value) => [
              `${formatNumber(value, lang)} ${t("common.toman")}`,
              t("admin.dashboard.charts.revenueLabel"),
            ]}
          />
          <Area
            type="monotone"
            dataKey="amount"
            stroke="#2563eb"
            strokeWidth={2.5}
            fill="url(#adminRevenueFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}