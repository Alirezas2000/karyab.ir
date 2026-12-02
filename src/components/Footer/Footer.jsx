import { useLanguage } from "../../contexts/LanguageContext.jsx";
import styles from "./Footer.module.css";

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className={styles.footer}>
      <div className="container">
        <p className={styles.demo}>{t("footer.demo")}</p>
        <p className={styles.rights}>
          © {new Date().getFullYear()} {t("brand.name")}. {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
}