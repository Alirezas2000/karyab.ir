import styles from "./DonutChart.module.css";

const SIZE = 180;
const STROKE = 26;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function DonutChart({ data, totalLabel, emptyText, formatValue }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) return <p className={styles.empty}>{emptyText}</p>;

  let offset = 0;
  const segments = data
    .filter((item) => item.value > 0)
    .map((item) => {
      const length = (item.value / total) * CIRCUMFERENCE;
      const segment = { ...item, length, offset };
      offset += length;
      return segment;
    });

  const summary = data.map((item) => `${item.label}: ${formatValue(item.value)}`).join(", ");

  return (
    <div className={styles.wrap}>
      <div className={styles.chart}>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={summary}>
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="#eef2f7"
              strokeWidth={STROKE}
            />
            {segments.map((segment) => (
              <circle
                key={segment.key}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={segment.color}
                strokeWidth={STROKE}
                strokeDasharray={`${segment.length} ${CIRCUMFERENCE - segment.length}`}
                strokeDashoffset={-segment.offset}
              />
            ))}
          </g>
        </svg>
        <div className={styles.center}>
          <strong>{formatValue(total)}</strong>
          <span>{totalLabel}</span>
        </div>
      </div>

      <ul className={styles.legend}>
        {data.map((item) => (
          <li key={item.key}>
            <span className={styles.dot} style={{ background: item.color }} aria-hidden="true" />
            <span className={styles.name}>{item.label}</span>
            <strong>{formatValue(item.value)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}