import { useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { AVATAR_MAX_INPUT, AVATAR_TYPES, resizeImage } from "../../utils/files.js";
import styles from "./AvatarUpload.module.css";

export default function AvatarUpload({ value, initial, onChange }) {
  const { t } = useLanguage();
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");

    if (!AVATAR_TYPES.includes(file.type)) {
      setError(t("freelancer.complete.photoType"));
      return;
    }
    if (file.size > AVATAR_MAX_INPUT) {
      setError(t("freelancer.complete.photoSize"));
      return;
    }

    setBusy(true);
    try {
      onChange(await resizeImage(file));
    } catch {
      setError(t("freelancer.complete.photoFailed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.preview}>
        {value ? <img src={value} alt="" /> : <span>{initial}</span>}
      </div>

      <div className={styles.side}>
        <div className={styles.buttons}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            <Camera size={18} aria-hidden="true" />
            {value ? t("freelancer.complete.photoChange") : t("freelancer.complete.photoChoose")}
          </button>
          {value && (
            <button type="button" className={styles.remove} onClick={() => onChange("")}>
              <Trash2 size={16} aria-hidden="true" />
              {t("freelancer.complete.photoRemove")}
            </button>
          )}
        </div>
        <p className={styles.hint}>{t("freelancer.complete.photoHint")}</p>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFile}
        className={styles.input}
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  );
}