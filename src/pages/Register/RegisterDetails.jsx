import { useState } from "react";
import { Lock, User } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useErrorText } from "../../hooks/useErrorText.js";
import AuthCard from "../../components/AuthCard/AuthCard.jsx";
import FormField from "../../components/Form/FormField.jsx";
import PasswordField from "../../components/Form/PasswordField.jsx";
import { registrationService } from "../../services/registrationService.js";
import { demoHash } from "../../utils/demoHash.js";

const PASSWORD_MIN = 6;

export default function RegisterDetails() {
  const { t, localePath } = useLanguage();
  const navigate = useNavigate();
  const [draft] = useState(() => registrationService.get());
  const [values, setValues] = useState({
    firstName: draft.firstName || "",
    lastName: draft.lastName || "",
    password: "",
    confirm: "",
  });
  const [touched, setTouched] = useState({});

  const errors = {};
  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  if (!firstName) errors.firstName = { key: "validation.required" };
  else if (firstName.length < 2) errors.firstName = { key: "validation.minLength", params: { min: 2 } };
  if (!lastName) errors.lastName = { key: "validation.required" };
  else if (lastName.length < 2) errors.lastName = { key: "validation.minLength", params: { min: 2 } };
  if (!values.password) errors.password = { key: "validation.required" };
  else if (values.password.length < PASSWORD_MIN) {
    errors.password = { key: "validation.passwordMin", params: { min: PASSWORD_MIN } };
  }
  if (!values.confirm) errors.confirm = { key: "validation.required" };
  else if (values.confirm !== values.password) errors.confirm = { key: "validation.passwordMatch" };
  const errorText = useErrorText(errors, touched);

  if (!draft.verified) return <Navigate to={localePath("/register")} replace />;

  const setField = (name) => (value) => setValues((v) => ({ ...v, [name]: value }));
  const touch = (name) => () => setTouched((tc) => ({ ...tc, [name]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Object.keys(errors).length > 0) {
      setTouched({ firstName: true, lastName: true, password: true, confirm: true });
      return;
    }
    registrationService.update({
      firstName,
      lastName,
      passwordHash: demoHash(values.password),
    });
    navigate(localePath("/choose-role"));
  };

  return (
    <AuthCard
      step={3}
      title={t("auth.details.title")}
      subtitle={t("auth.details.subtitle")}
      note={t("auth.demoWarning")}
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          id="firstName"
          label={t("auth.firstName")}
          value={values.firstName}
          onChange={setField("firstName")}
          onBlur={touch("firstName")}
          error={errorText("firstName")}
          autoComplete="given-name"
        />
        <FormField
          id="lastName"
          label={t("auth.lastName")}
          value={values.lastName}
          onChange={setField("lastName")}
          onBlur={touch("lastName")}
          error={errorText("lastName")}
          autoComplete="family-name"
        />
        <PasswordField
          id="password"
          label={t("auth.password")}
          value={values.password}
          onChange={setField("password")}
          onBlur={touch("password")}
          error={errorText("password")}
          autoComplete="new-password"
        />
        <PasswordField
          id="confirm"
          label={t("auth.confirmPassword")}
          value={values.confirm}
          onChange={setField("confirm")}
          onBlur={touch("confirm")}
          error={errorText("confirm")}
          autoComplete="new-password"
        />
        <button type="submit" className="btn btn-primary">
          {t("auth.details.submit")}
        </button>
      </form>
    </AuthCard>
  );
}