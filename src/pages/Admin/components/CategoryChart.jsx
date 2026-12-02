import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { formatNumber } from "../../../utils/format.js";
import styles from "./ChartBox.module.css";

const shorten = (text) => (text.length > 22 ? `${text.slice(0, 21)}…` : text);

export default function CategoryChart({ data }) {
  const { t, lang, dir } = useLanguage();

  if (data.length === 0) return <p className={styles.empty}>{t("admin.dashboard.charts.empty")}</p>;

  const rows = data.map((item) => ({ ...item, short: shorten(String(item.name)) }));

  return (
    <div className={styles.box} dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 20, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11 }}
            tickFormatter={(value) => formatNumber(value, lang)}
          />
          <YAxis
            type="category"
            dataKey="short"
            width={150}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{ direction: dir, borderRadius: 10, border: "1px solid #e3e8f0" }}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.name ?? ""}
            formatter={(value) => [
              formatNumber(value, lang),
              t("admin.dashboard.charts.projectLabel"),
            ]}
          />
          <Bar dataKey="count" fill="#2563eb" radius={[0, 6, 6, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}