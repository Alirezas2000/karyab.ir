import { useState } from "react";
import { Link } from "react-router-dom";
import { Phone, Lock } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { useErrorText } from "../../hooks/useErrorText.js";
import AuthCard from "../../components/AuthCard/AuthCard.jsx";
import FormField from "../../components/Form/FormField.jsx";
import PasswordField from "../../components/Form/PasswordField.jsx";
import { DEMO_PASSWORD } from "../../utils/demoHash.js";
import { isPhone, normalizePhone } from "../../utils/validators.js";
import { getFullName } from "../../utils/user.js";
import styles from "./Login.module.css";

export default function Login() {
  const { t, lang, localePath } = useLanguage();
  const { login } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ phone: "", password: "" });
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState("");

  const phone = normalizePhone(values.phone);
  const errors = {};
  if (!values.phone.trim()) errors.phone = { key: "validation.required" };
  else if (!isPhone(phone)) errors.phone = { key: "validation.phone" };
  if (!values.password) errors.password = { key: "validation.required" };
  const errorText = useErrorText(errors, touched);

  const setField = (name) => (value) => setValues((v) => ({ ...v, [name]: value }));
  const touch = (name) => () => setTouched((tc) => ({ ...tc, [name]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    if (Object.keys(errors).length > 0) {
      setTouched({ phone: true, password: true });
      return;
    }
    const result = login(phone, values.password);
    if (!result.ok) {
      setFormError(t(`auth.login.${result.error}`));
      return;
    }
    toast.success(t("auth.toast.welcome", { name: getFullName(result.user, lang) }));
    // بعد از ورود موفق، GuestOnly کاربر را به صفحه قبلی یا خانه هدایت می‌کند
  };

  const fillDemo = (phoneValue) => {
    setValues({ phone: phoneValue, password: DEMO_PASSWORD });
    setFormError("");
    setTouched({});
  };

  return (
    <AuthCard
      title={t("auth.login.title")}
      subtitle={t("auth.login.subtitle")}
      error={formError}
      note={t("auth.demoWarning")}
      footer={
        <>
          {t("auth.login.noAccount")}{" "}
          <Link to={localePath("/register")}>{t("auth.login.goRegister")}</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          id="phone"
          label={t("auth.phone")}
          type="tel"
          ltr
          inputMode="tel"
          icon={<Phone size={18} aria-hidden="true" />}
          value={values.phone}
          onChange={setField("phone")}
          onBlur={touch("phone")}
          error={errorText("phone")}
          placeholder={t("auth.phonePlaceholder")}
          autoComplete="tel"
        />
        <PasswordField
          id="password"
          label={t("auth.password")}
          icon={<Lock size={18} aria-hidden="true" />}
          value={values.password}
          onChange={setField("password")}
          onBlur={touch("password")}
          error={errorText("password")}
          autoComplete="current-password"
        />
        <button type="submit" className="btn btn-primary">
          {t("auth.login.submit")}
        </button>
      </form>

      <div className={styles.demo}>
        <div className={styles.demoHead}>
          <strong>{t("auth.login.demoTitle")}</strong>
          <span className={styles.demoTag}>DEMO</span>
        </div>
        <p>{t("auth.login.demoText", { password: DEMO_PASSWORD })}</p>
        <div className={styles.demoButtons}>
          <button type="button" className={styles.chip} onClick={() => fillDemo("09120000001")}>
            {t("auth.login.demoEmployer")}
          </button>
          <button type="button" className={styles.chip} onClick={() => fillDemo("09130000001")}>
            {t("auth.login.demoFreelancer")}
          </button>
        </div>
      </div>
    </AuthCard>
  );
}