import { Star } from "lucide-react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useData } from "../../../contexts/DataContext.jsx";
import SectionTitle from "../../../components/SectionTitle/SectionTitle.jsx";
import { formatNumber, localized } from "../../../utils/format.js";
import styles from "./Reviews.module.css";

export default function Reviews() {
  const { t, lang } = useLanguage();
  const { reviews } = useData();

  if (reviews.length === 0) return null;

  return (
    <section className="section">
      <div className="container">
        <SectionTitle title={t("reviews.title")} subtitle={t("reviews.subtitle")} />
        <div className={styles.grid}>
          {reviews.map((r) => {
            const name = localized(r.name, lang);
            return (
              <figure key={r.id} className={styles.card}>
                <div
                  className={styles.stars}
                  role="img"
                  aria-label={t("reviews.rating", { count: formatNumber(r.rating, lang) })}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={16}
                      fill={n <= r.rating ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className={styles.text}>{localized(r.text, lang)}</blockquote>
                <figcaption className={styles.author}>
                  <span className={styles.avatar}>{name.charAt(0)}</span>
                  <span>
                    <strong>{name}</strong>
                    <small>{localized(r.role, lang)}</small>
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}