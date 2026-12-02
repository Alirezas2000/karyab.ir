import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import AdminDialog from "./AdminDialog.jsx";

export default function AdminConfirm({ title, message, confirmLabel, danger = false, onConfirm, onCancel }) {
  const { t } = useLanguage();

  return (
    <AdminDialog
      title={title}
      size="sm"
      onClose={onCancel}
      footer={
        <>
          <button
            type="button"
            className={`a-btn ${danger ? "a-btn-danger" : "a-btn-primary"}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
          <button type="button" className="a-btn a-btn-outline" onClick={onCancel}>
            {t("admin.common.cancel")}
          </button>
        </>
      }
    >
      <p style={{ margin: 0 }}>{message}</p>
    </AdminDialog>
  );
}