import { useCallback, useMemo, useState } from "react";
import { Download, RotateCcw, Trash2 } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAdminAuth } from "../../contexts/AdminAuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import {
  clearAllSiteData,
  exportAllData,
  getAdminAccount,
  getStorageReport,
  restoreSampleData,
} from "../../services/adminService.js";
import { formatNumber, localized } from "../../utils/format.js";
import AdminConfirm from "./components/AdminConfirm.jsx";
import styles from "./SettingsPage.module.css";

export default function SettingsPage() {
  const { t, lang } = useLanguage();
  const { admin } = useAdminAuth();
  const { reloadAll } = useData();
  const toast = useToast();
  const [version, setVersion] = useState(0);
  const [confirm, setConfirm] = useState(null);

  const account = getAdminAccount();
  const report = useMemo(
    () => getStorageReport(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [version]
  );
  const totalBytes = report.reduce((sum, item) => sum + item.bytes, 0);
  const kb = (bytes) => t("admin.settings.data.kb", { count: formatNumber(Math.max(0.1, Math.round(bytes / 102.4) / 10), lang) });

  const handleExport = useCallback(() => {
    const blob = new Blob([exportAllData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `karyab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success(t("admin.settings.data.exported"));
  }, [t, toast]);

  const runConfirm = () => {
    const action = confirm;
    setConfirm(null);
    if (!action) return;

    if (action === "restore") {
      restoreSampleData();
      reloadAll();
      setVersion((v) => v + 1);
      toast.success(t("admin.settings.danger.restored"));
      return;
    }

    // پاک‌سازی کامل: همه داده‌ها و نشست‌ها پاک می‌شوند و سایت از اول بالا می‌آید
    clearAllSiteData();
    window.location.assign(import.meta.env.BASE_URL);
  };

  const confirmTexts = {
    restore: {
      title: t("admin.settings.danger.restoreConfirmTitle"),
      message: t("admin.settings.danger.restoreConfirmText"),
      label: t("admin.settings.danger.restore"),
    },
    clear: {
      title: t("admin.settings.danger.clearConfirmTitle"),
      message: t("admin.settings.danger.clearConfirmText"),
      label: t("admin.settings.danger.clear"),
    },
  };

  return (
    <div>
      <h1 className="a-page-title">{t("admin.nav.settings")}</h1>
      <p className="a-page-sub">{t("admin.settings.subtitle")}</p>

      <section className={`a-card ${styles.section}`}>
        <h2>{t("admin.settings.account.title")}</h2>
        <dl className={styles.account}>
          <div>
            <dt>{t("admin.settings.account.username")}</dt>
            <dd>
              <bdi dir="ltr">{account.username}</bdi>
            </dd>
          </div>
          <div>
            <dt>{t("admin.settings.account.name")}</dt>
            <dd>{localized(admin?.displayName, lang)}</dd>
          </div>
        </dl>
        <p className={styles.note}>{t("admin.settings.account.note")}</p>
      </section>

      <section className={`a-card ${styles.section}`}>
        <h2>{t("admin.settings.data.title")}</h2>
        <p className={styles.sub}>{t("admin.settings.data.subtitle")}</p>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{t("admin.settings.data.key")}</th>
                <th scope="col">{t("admin.settings.data.count")}</th>
                <th scope="col">{t("admin.settings.data.size")}</th>
              </tr>
            </thead>
            <tbody>
              {report.map((item) => (
                <tr key={item.key}>
                  <td>{t(`admin.settings.data.keys.${item.key}`)}</td>
                  <td>{formatNumber(item.count, lang)}</td>
                  <td>{kb(item.bytes)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">{t("admin.settings.data.total")}</th>
                <td />
                <td>{kb(totalBytes)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className={styles.row}>
          <button type="button" className="a-btn a-btn-primary" onClick={handleExport}>
            <Download size={18} aria-hidden="true" />
            {t("admin.settings.data.export")}
          </button>
          <span className={styles.note}>{t("admin.settings.data.exportNote")}</span>
        </div>
      </section>

      <section className={`a-card ${styles.section} ${styles.danger}`}>
        <h2>{t("admin.settings.danger.title")}</h2>

        <div className={styles.action}>
          <div>
            <strong>{t("admin.settings.danger.restoreTitle")}</strong>
            <p>{t("admin.settings.danger.restoreText")}</p>
          </div>
          <button type="button" className="a-btn a-btn-outline" onClick={() => setConfirm("restore")}>
            <RotateCcw size={18} aria-hidden="true" />
            {t("admin.settings.danger.restore")}
          </button>
        </div>

        <div className={styles.action}>
          <div>
            <strong>{t("admin.settings.danger.clearTitle")}</strong>
            <p>{t("admin.settings.danger.clearText")}</p>
          </div>
          <button type="button" className="a-btn a-btn-danger" onClick={() => setConfirm("clear")}>
            <Trash2 size={18} aria-hidden="true" />
            {t("admin.settings.danger.clear")}
          </button>
        </div>
      </section>

      {confirm && (
        <AdminConfirm
          title={confirmTexts[confirm].title}
          message={confirmTexts[confirm].message}
          confirmLabel={confirmTexts[confirm].label}
          danger
          onConfirm={runConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}