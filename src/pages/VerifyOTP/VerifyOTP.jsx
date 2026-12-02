import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useErrorText } from "../../hooks/useErrorText.js";
import AuthCard from "../../components/AuthCard/AuthCard.jsx";
import FormField from "../../components/Form/FormField.jsx";
import { registrationService } from "../../services/registrationService.js";
import { otpService } from "../../services/dataService.js";
import { toEnglishDigits } from "../../utils/validators.js";

export default function VerifyOTP() {
  const { t, localePath } = useLanguage();
  const navigate = useNavigate();
  const [draft] = useState(() => registrationService.get());
  const [code, setCode] = useState("");
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState("");

  const digits = toEnglishDigits(code).replace(/\D/g, "");
  const errors = {};
  if (!digits) errors.code = { key: "validation.required" };
  else if (digits.length !== 4) errors.code = { key: "validation.otp" };
  const errorText = useErrorText(errors, touched);

  if (!draft.phone) return <Navigate to={localePath("/register")} replace />;

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    if (errors.code) {
      setTouched({ code: true });
      return;
    }
    if (!otpService.isValid(digits)) {
      setFormError(t("auth.otp.invalid"));
      return;
    }
    registrationService.update({ verified: true });
    navigate(localePath("/register/details"));
  };

  return (
    <AuthCard
      step={2}
      title={t("auth.otp.title")}
      subtitle={t("auth.otp.subtitle", { phone: draft.phone })}
      error={formError}
      note={t("auth.otp.demoNote")}
      footer={<Link to={localePath("/register")}>{t("auth.otp.editPhone")}</Link>}
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          id="code"
          label={t("auth.otp.code")}
          ltr
          icon={<KeyRound size={18} aria-hidden="true" />}
          inputMode="numeric"
          maxLength={4}
          value={code}
          onChange={setCode}
          onBlur={() => setTouched({ code: true })}
          error={errorText("code")}
          placeholder="1234"
          autoComplete="one-time-code"
        />
        <button type="submit" className="btn btn-primary">
          {t("auth.otp.submit")}
        </button>
      </form>
    </AuthCard>
  );
}