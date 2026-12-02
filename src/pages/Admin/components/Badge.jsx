import styles from "./Badge.module.css";

// tone: success | warning | danger | info | neutral
export default function Badge({ tone = "neutral", children }) {
  return <span className={`${styles.badge} ${styles[tone] || ""}`}>{children}</span>;
}