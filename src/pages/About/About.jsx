import { useMemo } from "react";
import { Briefcase, Building2, Eye, Layers, ShieldCheck, Target, Users, Wallet, Zap } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import SectionTitle from "../../components/SectionTitle/SectionTitle.jsx";
import { formatNumber } from "../../utils/format.js";
import styles from "./About.module.css";

const goals = ["goal1", "goal2", "goal3"];
const benefits = [
  { key: "benefit1", Icon: Zap },
  { key: "benefit2", Icon: Layers },
  { key: "benefit3", Icon: Users },
  { key: "benefit4", Icon: ShieldCheck },
];

export default function About() {
  const { t, lang } = useLanguage();
  const { jobs, categories } = useData();

  const stats = useMemo(() => {
    const employers = new Set(jobs.map((j) => j.employerId)).size;
    const budget = Math.round(jobs.reduce((sum, j) => sum + j.price, 0) / 1000000);
    return [
      { key: "jobs", value: jobs.length, Icon: Briefcase },
      { key: "categories", value: categories.length, Icon: Layers },
      { key: "employers", value: employers, Icon: Building2 },
      { key: "budget", value: budget, Icon: Wallet },
    ];
  }, [jobs, categories]);

  return (
    <>
      <PageHeader title={t("about.title")} subtitle={t("about.subtitle")} />

      <section className="section">
        <div className="container">
          <div className={styles.intro}>
            <h2>{t("about.introTitle")}</h2>
            <p>{t("about.introText")}</p>
            <p className={styles.demo}>{t("about.demoNote")}</p>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <SectionTitle title={t("about.goalsTitle")} />
          <div className={styles.grid}>
            {goals.map((key) => (
              <div key={key} className={styles.card}>
                <span className={styles.icon}>
                  <Target size={24} aria-hidden="true" />
                </span>
                <h3>{t(`about.${key}Title`)}</h3>
                <p>{t(`about.${key}Text`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className={styles.vision}>
            <span className={styles.visionIcon}>
              <Eye size={30} aria-hidden="true" />
            </span>
            <div>
              <h2>{t("about.visionTitle")}</h2>
              <p>{t("about.visionText")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <SectionTitle title={t("about.benefitsTitle")} />
          <div className={styles.grid}>
            {benefits.map(({ key, Icon }) => (
              <div key={key} className={styles.card}>
                <span className={styles.icon}>
                  <Icon size={24} aria-hidden="true" />
                </span>
                <h3>{t(`about.${key}Title`)}</h3>
                <p>{t(`about.${key}Text`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.stats}>
        <div className={`container ${styles.statsGrid}`}>
          {stats.map(({ key, value, Icon }) => (
            <div key={key} className={styles.stat}>
              <Icon size={28} aria-hidden="true" />
              <strong>{formatNumber(value, lang)}</strong>
              <span>{t(`stats.${key}`)}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}