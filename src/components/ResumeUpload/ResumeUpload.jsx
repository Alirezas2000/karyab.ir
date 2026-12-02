import { useRef, useState } from "react";
import { FileText, Trash2, Upload } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { RESUME_MAX, RESUME_MAX_KB, readAsDataURL } from "../../utils/files.js";
import { formatNumber } from "../../utils/format.js";
import styles from "./ResumeUpload.module.css";

export default function ResumeUpload({ value, onChange }) {
  const { t, lang } = useLanguage();
  const inputRef = useRef(null);
  const [error, setError] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");

    const looksLikePdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    if (!looksLikePdf) {
      setError(t("freelancer.complete.resumeType"));
      return;
    }
    if (file.size > RESUME_MAX) {
      setError(t("freelancer.complete.resumeSize", { max: formatNumber(RESUME_MAX_KB, lang) }));
      return;
    }

    try {
      const dataUrl = await readAsDataURL(file);
      const base64 = dataUrl.split(",")[1] || "";
      // هر فایل PDF واقعی با %PDF شروع می‌شود که در base64 به JVBERi تبدیل می‌شود
      if (!base64.startsWith("JVBERi")) {
        setError(t("freelancer.complete.resumeInvalid"));
        return;
      }
      onChange({
        name: file.name.slice(0, 80),
        size: file.size,
        dataUrl: dataUrl.replace(/^data:[^;,]*/, "data:application/pdf"),
      });
    } catch {
      setError(t("freelancer.complete.resumeInvalid"));
    }
  };

  return (
    <div className={styles.wrap}>
      <p className={styles.warn}>{t("freelancer.complete.resumeWarning")}</p>

      {value ? (
        <div className={styles.file}>
          <span className={styles.icon}>
            <FileText size={22} aria-hidden="true" />
          </span>
          <div className={styles.info}>
            <strong dir="ltr">{value.name}</strong>
            <span>
              {t("freelancer.kb", {
                count: formatNumber(Math.max(1, Math.round(value.size / 1024)), lang),
              })}
            </span>
          </div>
          <button type="button" className={styles.remove} onClick={() => onChange(null)}>
            <Trash2 size={16} aria-hidden="true" />
            {t("freelancer.complete.resumeRemove")}
          </button>
        </div>
      ) : null}

      <div className={styles.actions}>
        <button type="button" className="btn btn-outline" onClick={() => inputRef.current?.click()}>
          <Upload size={18} aria-hidden="true" />
          {value ? t("freelancer.complete.resumeChange") : t("freelancer.complete.resumeChoose")}
        </button>
        <span className={styles.hint}>
          {t("freelancer.complete.resumeHint", { max: formatNumber(RESUME_MAX_KB, lang) })}
        </span>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleFile}
        className={styles.input}
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  );
}