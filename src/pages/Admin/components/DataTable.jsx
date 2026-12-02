import { useState } from "react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { formatNumber } from "../../../utils/format.js";
import styles from "./DataTable.module.css";

// columns: [{ key, header, render(row), className? }]   rows: هر ردیف باید id داشته باشد
export default function DataTable({ columns, rows, emptyText, caption, pageSize = 12, rowClass }) {
  const { t, lang } = useLanguage();
  const [limit, setLimit] = useState(pageSize);

  if (rows.length === 0) {
    return <div className={`a-card ${styles.empty}`}>{emptyText}</div>;
  }

  const visible = rows.slice(0, limit);

  return (
    <div className={`a-card ${styles.card}`}>
      <div className={styles.scroll} role="region" aria-label={caption} tabIndex={0}>
        <table className={styles.table}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={column.className}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className={rowClass ? rowClass(row) : undefined}>
                {columns.map((column) => (
                  <td key={column.key} className={column.className}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {limit < rows.length && (
        <div className={styles.more}>
          <button
            type="button"
            className="a-btn a-btn-outline a-btn-sm"
            onClick={() => setLimit((value) => value + pageSize)}
          >
            {t("admin.common.showMore")} ({formatNumber(rows.length - limit, lang)})
          </button>
        </div>
      )}
    </div>
  );
}