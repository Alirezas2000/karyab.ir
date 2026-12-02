import styles from "./StatCard.module.css";

export default function StatCard({ label, value, unit, hint, Icon, tone = "blue" }) {
  return (
    <article className={`a-card ${styles.card}`}>
      <span className={`${styles.icon} ${styles[tone]}`}>
        <Icon size={22} aria-hidden="true" />
      </span>
      <div className={styles.body}>
        <span className={styles.label}>{label}</span>
        <strong className={styles.value}>
          {value}
          {unit && <small>{unit}</small>}
        </strong>
        {hint && <span className={styles.hint}>{hint}</span>}
      </div>
    </article>
  );
}