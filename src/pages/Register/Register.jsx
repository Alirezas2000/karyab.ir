import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Phone } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useErrorText } from "../../hooks/useErrorText.js";
import AuthCard from "../../components/AuthCard/AuthCard.jsx";
import FormField from "../../components/Form/FormField.jsx";
import { registrationService } from "../../services/registrationService.js";
import { userService } from "../../services/dataService.js";
import { isPhone, normalizePhone } from "../../utils/validators.js";

export default function Register() {
  const { t, localePath } = useLanguage();
  const navigate = useNavigate();
  const [phone, setPhone] = useState(() => registrationService.get().phone || "");
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState("");

  const normalized = normalizePhone(phone);
  const errors = {};
  if (!phone.trim()) errors.phone = { key: "validation.required" };
  else if (!isPhone(normalized)) errors.phone = { key: "validation.phone" };
  const errorText = useErrorText(errors, touched);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    if (errors.phone) {
      setTouched({ phone: true });
      return;
    }
    if (userService.getByPhone(normalized)) {
      setFormError(t("auth.register.phoneExists"));
      return;
    }
    registrationService.start(normalized);
    navigate(localePath("/verify-otp"));
  };

  return (
    <AuthCard
      step={1}
      title={t("auth.register.title")}
      subtitle={t("auth.register.subtitle")}
      error={formError}
      note={t("auth.demoWarning")}
      footer={
        <>
          {t("auth.register.haveAccount")}{" "}
          <Link to={localePath("/login")}>{t("auth.register.goLogin")}</Link>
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
          value={phone}
          onChange={setPhone}
          onBlur={() => setTouched({ phone: true })}
          error={errorText("phone")}
          placeholder={t("auth.phonePlaceholder")}
          autoComplete="tel"
        />
        <button type="submit" className="btn btn-primary">
          {t("auth.register.submit")}
        </button>
      </form>
    </AuthCard>
  );
}