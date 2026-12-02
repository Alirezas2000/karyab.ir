import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Globe, Lock, ShieldCheck, User } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAdminAuth } from "../../contexts/AdminAuthContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { getAdminAccount } from "../../services/adminService.js";
import { localized } from "../../utils/format.js";
import "../../styles/admin.css";
import styles from "./AdminLogin.module.css";

export default function AdminLogin() {
  const { t, lang, localePath, switchLang } = useLanguage();
  const { login } = useAdminAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const demo = getAdminAccount();

  const [values, setValues] = useState({ username: "", password: "" });
  const [show, setShow] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const setField = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));
  const otherLang = lang === "fa" ? "en" : "fa";

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSubmitted(true);
    if (!values.username.trim() || !values.password) return;

    const result = login(values.username, values.password);
    if (!result.ok) {
      setError(t("admin.login.invalid"));
      return;
    }
    toast.success(t("admin.login.welcome", { name: localized(result.admin.displayName, lang) }));
    navigate(localePath("/admin/dashboard"), { replace: true });
  };

  const fillDemo = () => {
    setValues({ username: demo.username, password: demo.password });
    setError("");
    setSubmitted(false);
  };

  return (
    <div className={`admin-theme ${styles.page}`}>
      <div className={styles.top}>
        <Link to={localePath("/home")} className={styles.ghost}>
          {t("admin.backToSite")}
        </Link>
        <button type="button" className={styles.ghost} onClick={() => switchLang(otherLang)}>
          <Globe size={16} aria-hidden="true" />
          {t(`lang.${otherLang}`)}
        </button>
      </div>

      <div className={styles.card}>
        <span className={styles.icon}>
          <ShieldCheck size={30} aria-hidden="true" />
        </span>
        <h1 className={styles.title}>{t("admin.login.title")}</h1>
        <p className={styles.subtitle}>{t("admin.login.subtitle")}</p>

        {error && (
          <div className={styles.error} role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.field}>
            <label htmlFor="admin-username">{t("admin.login.username")}</label>
            <div className={styles.inputWrap}>
              <User size={18} aria-hidden="true" className={styles.fieldIcon} />
              <input
                id="admin-username"
                type="text"
                value={values.username}
                onChange={setField("username")}
                autoComplete="username"
                aria-invalid={submitted && !values.username.trim() ? "true" : "false"}
              />
            </div>
            {submitted && !values.username.trim() && (
              <p className={styles.fieldError}>{t("validation.required")}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="admin-password">{t("admin.login.password")}</label>
            <div className={styles.inputWrap}>
              <Lock size={18} aria-hidden="true" className={styles.fieldIcon} />
              <input
                id="admin-password"
                type={show ? "text" : "password"}
                value={values.password}
                onChange={setField("password")}
                autoComplete="current-password"
                aria-invalid={submitted && !values.password ? "true" : "false"}
              />
              <button
                type="button"
                className={styles.toggle}
                onClick={() => setShow((v) => !v)}
                aria-label={show ? t("admin.login.hidePassword") : t("admin.login.showPassword")}
                aria-pressed={show}
              >
                {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
            {submitted && !values.password && (
              <p className={styles.fieldError}>{t("validation.required")}</p>
            )}
          </div>

          <button type="submit" className="a-btn a-btn-primary">
            {t("admin.login.submit")}
          </button>
        </form>

        <div className={styles.demo}>
          <strong>{t("admin.login.demoTitle")}</strong>
          <p dir="ltr">
            {t("admin.login.demoText", { username: demo.username, password: demo.password })}
          </p>
          <button type="button" className="a-btn a-btn-outline" onClick={fillDemo}>
            {t("admin.login.fill")}
          </button>
        </div>

        <p className={styles.warning}>{t("admin.login.warning")}</p>
      </div>
    </div>
  );
}