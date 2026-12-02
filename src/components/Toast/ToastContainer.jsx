import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import styles from "./Toast.module.css";

const icons = {
  success: CircleCheck,
  error: CircleAlert,
  info: Info,
};

export default function ToastContainer({ toasts, onDismiss }) {
  const { t } = useLanguage();

  return (
    <div className={styles.container} role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = icons[toast.type] || Info;
        return (
          <div key={toast.id} className={`${styles.toast} ${styles[toast.type] || ""}`}>
            <Icon size={20} aria-hidden="true" />
            <span className={styles.message}>{toast.message}</span>
            <button
              type="button"
              className={styles.close}
              onClick={() => onDismiss(toast.id)}
              aria-label={t("common.close")}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}