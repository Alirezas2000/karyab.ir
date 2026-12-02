import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import FormField from "./FormField.jsx";
import styles from "./PasswordField.module.css";

export default function PasswordField(props) {
  const { t } = useLanguage();
  const [show, setShow] = useState(false);

  return (
    <FormField
      {...props}
      type={show ? "text" : "password"}
      adornment={
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setShow((v) => !v)}
          aria-label={show ? t("auth.hidePassword") : t("auth.showPassword")}
          aria-pressed={show}
        >
          {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      }
    />
  );
}