import { Link } from "react-router-dom";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import styles from "./Logo.module.css";

// هر فایلی با نام logo.* در پوشه images به‌صورت خودکار پیدا می‌شود
const logoFiles = import.meta.glob("../../../assets/images/logo.*", {
  eager: true,
  query: "?url",
  import: "default",
});
const logoSrc = Object.values(logoFiles)[0];

export default function Logo({ height = 40 }) {
  const { t, localePath } = useLanguage();
  return (
    <Link to={localePath("/home")} className={styles.logo} aria-label={t("brand.name")}>
      {logoSrc ? (
        <img src={logoSrc} alt={t("brand.name")} className={styles.img} style={{ height }} />
      ) : (
        <>
          <span className={styles.mark}>K</span>
          <span className={styles.text}>{t("brand.name")}</span>
        </>
      )}
    </Link>
  );
}