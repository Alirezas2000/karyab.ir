import { MessageSquare, ShieldCheck, UserPlus } from "lucide-react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import SectionTitle from "../../../components/SectionTitle/SectionTitle.jsx";
import styles from "./Intro.module.css";

const points = [
  { key: "point1", Icon: UserPlus },
  { key: "point2", Icon: ShieldCheck },
  { key: "point3", Icon: MessageSquare },
];

export default function Intro() {
  const { t } = useLanguage();
  return (
    <section className="section section-white">
      <div className="container">
        <SectionTitle title={t("intro.title")} subtitle={t("intro.text")} />
        <div className={styles.grid}>
          {points.map(({ key, Icon }) => (
            <div key={key} className={styles.item}>
              <span className={styles.icon}>
                <Icon size={26} aria-hidden="true" />
              </span>
              <h3>{t(`intro.${key}Title`)}</h3>
              <p>{t(`intro.${key}Text`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}