import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { useErrorText } from "../../hooks/useErrorText.js";
import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import FormField from "../../components/Form/FormField.jsx";
import PasswordField from "../../components/Form/PasswordField.jsx";
import { localized } from "../../utils/format.js";
import { isPhone, normalizePhone } from "../../utils/validators.js";
import styles from "./EditProfile.module.css";

const PASSWORD_MIN = 6;

export default function EditProfile() {
  const { t, lang, localePath } = useLanguage();
  const { user, updateProfile, changePassword } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState(() => ({
    firstName: String(localized(user?.firstName, lang) || ""),
    lastName: String(localized(user?.lastName, lang) || ""),
    phone: user?.phone || "",
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  }));
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState("");

  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  const phone = normalizePhone(values.phone);
  const wantsPasswordChange = Boolean(
    values.currentPassword || values.newPassword || values.confirmNewPassword
  );

  const errors = {};
  if (!firstName) errors.firstName = { key: "validation.required" };
  else if (firstName.length < 2) errors.firstName = { key: "validation.minLength", params: { min: 2 } };
  if (!lastName) errors.lastName = { key: "validation.required" };
  else if (lastName.length < 2) errors.lastName = { key: "validation.minLength", params: { min: 2 } };
  if (!values.phone.trim()) errors.phone = { key: "validation.required" };
  else if (!isPhone(phone)) errors.phone = { key: "validation.phone" };
  if (wantsPasswordChange) {
    if (!values.currentPassword) errors.currentPassword = { key: "validation.required" };
    if (!values.newPassword) errors.newPassword = { key: "validation.required" };
    else if (values.newPassword.length < PASSWORD_MIN) {
      errors.newPassword = { key: "validation.passwordMin", params: { min: PASSWORD_MIN } };
    }
    if (!values.confirmNewPassword) errors.confirmNewPassword = { key: "validation.required" };
    else if (values.confirmNewPassword !== values.newPassword) {
      errors.confirmNewPassword = { key: "validation.passwordMatch" };
    }
  }
  const errorText = useErrorText(errors, touched);

  const setField = (name) => (value) => setValues((v) => ({ ...v, [name]: value }));
  const touch = (name) => () => setTouched((tc) => ({ ...tc, [name]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    if (Object.keys(errors).length > 0) {
      setTouched({
        firstName: true,
        lastName: true,
        phone: true,
        currentPassword: true,
        newPassword: true,
        confirmNewPassword: true,
      });
      return;
    }

    if (wantsPasswordChange) {
      const passResult = changePassword(values.currentPassword, values.newPassword);
      if (!passResult.ok) {
        setFormError(t(`editProfile.${passResult.error}`));
        return;
      }
    }

    const result = updateProfile({ firstName, lastName, phone });
    if (!result.ok) {
      setFormError(t(`editProfile.${result.error}`));
      return;
    }

    toast.success(t("auth.toast.profileSaved"));
    if (wantsPasswordChange) toast.info(t("auth.toast.passwordChanged"));
    navigate(localePath("/profile"));
  };

  return (
    <>
      <PageHeader title={t("editProfile.title")} subtitle={t("editProfile.subtitle")} />
      <section className="section">
        <div className="container">
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            {formError && (
              <div className={styles.error} role="alert">
                {formError}
              </div>
            )}

            <h2 className={styles.heading}>{t("editProfile.personalTitle")}</h2>
            <div className={styles.row}>
              <FormField
                id="firstName"
                label={t("auth.firstName")}
                value={values.firstName}
                onChange={setField("firstName")}
                onBlur={touch("firstName")}
                error={errorText("firstName")}
              />
              <FormField
                id="lastName"
                label={t("auth.lastName")}
                value={values.lastName}
                onChange={setField("lastName")}
                onBlur={touch("lastName")}
                error={errorText("lastName")}
              />
            </div>
            <FormField
              id="phone"
              label={t("auth.phone")}
              type="tel"
              ltr
              inputMode="tel"
              value={values.phone}
              onChange={setField("phone")}
              onBlur={touch("phone")}
              error={errorText("phone")}
            />

            <h2 className={styles.heading}>{t("editProfile.passwordTitle")}</h2>
            <p className={styles.hint}>{t("editProfile.passwordHint")}</p>
            <PasswordField
              id="currentPassword"
              label={t("editProfile.currentPassword")}
              value={values.currentPassword}
              onChange={setField("currentPassword")}
              onBlur={touch("currentPassword")}
              error={errorText("currentPassword")}
              autoComplete="current-password"
            />
            <div className={styles.row}>
              <PasswordField
                id="newPassword"
                label={t("editProfile.newPassword")}
                value={values.newPassword}
                onChange={setField("newPassword")}
                onBlur={touch("newPassword")}
                error={errorText("newPassword")}
                autoComplete="new-password"
              />
              <PasswordField
                id="confirmNewPassword"
                label={t("editProfile.confirmNewPassword")}
                value={values.confirmNewPassword}
                onChange={setField("confirmNewPassword")}
                onBlur={touch("confirmNewPassword")}
                error={errorText("confirmNewPassword")}
                autoComplete="new-password"
              />
            </div>

            <p className={styles.note}>{t("auth.demoWarning")}</p>

            <div className={styles.actions}>
              <button type="submit" className="btn btn-primary">
                {t("editProfile.save")}
              </button>
              <Link to={localePath("/profile")} className="btn btn-outline">
                {t("editProfile.cancel")}
              </Link>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}