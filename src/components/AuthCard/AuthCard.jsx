import { Info, MessageSquare, ShieldCheck, Zap } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import Logo from "../Header/Logo/Logo.jsx";
import StepIndicator from "../StepIndicator/StepIndicator.jsx";
import styles from "./AuthCard.module.css";

const POINTS = [
  { key: "point1", Icon: Zap },
  { key: "point2", Icon: ShieldCheck },
  { key: "point3", Icon: MessageSquare },
];

export default function AuthCard({ title, subtitle, step, error, note, children, footer }) {
  const { t } = useLanguage();

  return (
    <section className={styles.page}>
      <div className={styles.shell}>
        <aside className={styles.panel} aria-hidden="true">
          <div className={styles.panelContent}>
            <span className={styles.badge}>{t("brand.tagline")}</span>
            <h2 className={styles.panelTitle}>{t("auth.panel.title")}</h2>
            <p className={styles.panelText}>{t("auth.panel.text")}</p>
            <ul className={styles.points}>
              {POINTS.map(({ key, Icon }) => (
                <li key={key}>
                  <span className={styles.pointIcon}>
                    <Icon size={18} />
                  </span>
                  {t(`auth.panel.${key}`)}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className={styles.formSide}>
          <div className={styles.logo}>
            <Logo height={42} />
          </div>

          {step ? <StepIndicator current={step} /> : null}

          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

          {error && (
            <div className={styles.error} role="alert">
              {error}
            </div>
          )}

          {children}

          {note && (
            <p className={styles.note}>
              <Info size={16} aria-hidden="true" />
              <span>{note}</span>
            </p>
          )}
          {footer && <div className={styles.footer}>{footer}</div>}
        </div>
      </div>
    </section>
  );
}