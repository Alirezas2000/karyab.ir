import { BadgeCheck, Search, Send, UserPlus } from "lucide-react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import SectionTitle from "../../../components/SectionTitle/SectionTitle.jsx";
import styles from "./HowItWorks.module.css";

const steps = [
  { key: "step1", Icon: UserPlus },
  { key: "step2", Icon: Search },
  { key: "step3", Icon: Send },
  { key: "step4", Icon: BadgeCheck },
];

export default function HowItWorks() {
  const { t, lang } = useLanguage();
  const numberFormatter = new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US");

  return (
    <section className="section section-white">
      <div className="container">
        <SectionTitle title={t("how.title")} subtitle={t("how.subtitle")} />
        <ol className={styles.grid}>
          {steps.map(({ key, Icon }, index) => (
            <li key={key} className={styles.step}>
              <span className={styles.number}>{numberFormatter.format(index + 1)}</span>
              <span className={styles.icon}>
                <Icon size={26} aria-hidden="true" />
              </span>
              <h3>{t(`how.${key}Title`)}</h3>
              <p>{t(`how.${key}Text`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}