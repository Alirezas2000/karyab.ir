import styles from "./DetailList.module.css";

// items: [{ label, value, wide? }]؛ موردهای بدون مقدار نمایش داده نمی‌شوند
export default function DetailList({ items }) {
  const visible = items.filter(
    (item) => item.value !== undefined && item.value !== null && item.value !== ""
  );

  return (
    <dl className={styles.list}>
      {visible.map((item) => (
        <div key={item.label} className={item.wide ? styles.wide : ""}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}