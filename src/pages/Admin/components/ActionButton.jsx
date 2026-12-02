import styles from "./ActionButton.module.css";

export function RowActions({ children }) {
  return <div className={styles.row}>{children}</div>;
}

// tone: default | success | warning | danger
export default function ActionButton({ label, Icon, tone = "default", onClick, disabled = false }) {
  return (
    <button
      type="button"
      className={`${styles.btn} ${styles[tone] || ""}`}
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}