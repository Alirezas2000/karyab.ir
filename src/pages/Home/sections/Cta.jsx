import { Link } from "react-router-dom";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import styles from "./Cta.module.css";

export default function Cta() {
  const { t, localePath } = useLanguage();
  return (
    <section className="section">
      <div className="container">
        <div className={styles.box}>
          <h2>{t("cta.title")}</h2>
          <p>{t("cta.text")}</p>
          <Link to={localePath("/register")} className="btn btn-accent">
            {t("cta.button")}
          </Link>
        </div>
      </div>
    </section>
  );
}