import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Building2, Laptop } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import AuthCard from "../../components/AuthCard/AuthCard.jsx";
import { registrationService } from "../../services/registrationService.js";
import { getFullName } from "../../utils/user.js";
import { getRoleHome } from "../../utils/roleRoutes.js";
import styles from "./ChooseRole.module.css";

const ROLES = [
  { key: "employer", Icon: Building2 },
  { key: "freelancer", Icon: Laptop },
];

export default function ChooseRole() {
  const { t, lang, localePath } = useLanguage();
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [draft] = useState(() => registrationService.get());
  const [role, setRole] = useState("");
  const [error, setError] = useState("");

  const complete = draft.verified && draft.firstName && draft.lastName && draft.passwordHash;
  if (!complete) {
    return <Navigate to={localePath(draft.verified ? "/register/details" : "/register")} replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!role) {
      setError(t("auth.role.required"));
      return;
    }
    const result = register({
      phone: draft.phone,
      firstName: draft.firstName,
      lastName: draft.lastName,
      passwordHash: draft.passwordHash,
      role,
    });
    if (!result.ok) {
      setError(t("auth.register.phoneExists"));
      return;
    }
    registrationService.clear();
    toast.success(t("auth.toast.registered", { name: getFullName(result.user, lang) }));
    navigate(localePath(getRoleHome(role)));
  };

  return (
    <AuthCard
      step={4}
      title={t("auth.role.title")}
      subtitle={t("auth.role.subtitle")}
      error={error}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className={styles.options} role="radiogroup" aria-label={t("auth.role.title")}>
          {ROLES.map(({ key, Icon }) => (
            <label key={key} className={`${styles.option} ${role === key ? styles.selected : ""}`}>
              <input
                type="radio"
                name="role"
                value={key}
                checked={role === key}
                onChange={() => {
                  setRole(key);
                  setError("");
                }}
                className="sr-only"
              />
              <span className={styles.icon}>
                <Icon size={26} aria-hidden="true" />
              </span>
              <strong>{t(`auth.role.${key}`)}</strong>
              <span className={styles.text}>{t(`auth.role.${key}Text`)}</span>
            </label>
          ))}
        </div>
        <button type="submit" className="btn btn-primary">
          {t("auth.role.submit")}
        </button>
      </form>
    </AuthCard>
  );
}