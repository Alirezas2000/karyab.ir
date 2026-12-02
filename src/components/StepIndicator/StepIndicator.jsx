import { Check } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { formatNumber } from "../../utils/format.js";
import styles from "./StepIndicator.module.css";

const STEPS = ["phone", "verify", "details", "role"];

export default function StepIndicator({ current }) {
  const { t, lang } = useLanguage();

  return (
    <ol className={styles.steps}>
      {STEPS.map((key, index) => {
        const number = index + 1;
        const state = number < current ? styles.done : number === current ? styles.active : "";
        return (
          <li
            key={key}
            className={`${styles.step} ${state}`}
            aria-current={number === current ? "step" : undefined}
          >
            <span className={styles.dot}>
              {number < current ? (
                <Check size={14} aria-hidden="true" />
              ) : (
                formatNumber(number, lang)
              )}
            </span>
            <span className={styles.label}>{t(`auth.steps.${key}`)}</span>
          </li>
        );
      })}
    </ol>
  );
}