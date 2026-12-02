import { Globe } from "lucide-react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import styles from "./LanguageSwitcher.module.css";

export default function LanguageSwitcher() {
  const { lang, t, switchLang } = useLanguage();
  const target = lang === "fa" ? "en" : "fa";

  return (
    <button
      type="button"
      className={styles.button}
      onClick={() => switchLang(target)}
      aria-label={t("lang.switchTo")}
      title={t("lang.switchTo")}
    >
      <Globe size={18} />
      <span>{t(`lang.${target}`)}</span>
    </button>
  );
}