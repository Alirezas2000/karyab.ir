import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Pencil, Phone, UserRound } from "lucide-react";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useToast } from "../../../contexts/ToastContext.jsx";
import { getFullName, getInitial } from "../../../utils/user.js";
import styles from "./UserMenu.module.css";

export default function UserMenu({ onNavigate }) {
  const { t, lang, localePath } = useLanguage();
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const fullName = getFullName(user, lang);

  const closeAll = () => {
    setOpen(false);
    onNavigate?.();
  };

  const handleLogout = () => {
    closeAll();
    navigate(localePath("/home"));
    logout();
    toast.info(t("auth.toast.loggedOut"));
  };

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("userMenu.label")}
      >
        <span className={styles.avatar}>
          {user.avatar ? <img src={user.avatar} alt="" /> : getInitial(user, lang)}
        </span>
        <span className={styles.name}>{fullName}</span>
        <ChevronDown size={16} aria-hidden="true" className={open ? styles.flip : ""} />
      </button>

      {open && (
        <div className={styles.dropdown} role="menu">
          <div className={styles.info}>
            <strong>{fullName}</strong>
            <span className={styles.phone}>
              <Phone size={14} aria-hidden="true" />
              <bdi dir="ltr">{user.phone}</bdi>
            </span>
            <span className={styles.role}>{t(`roles.${user.role}`)}</span>
          </div>

          <Link to={localePath("/profile")} className={styles.item} role="menuitem" onClick={closeAll}>
            <UserRound size={18} aria-hidden="true" />
            {t("userMenu.viewProfile")}
          </Link>
          <Link
            to={localePath("/edit-profile")}
            className={styles.item}
            role="menuitem"
            onClick={closeAll}
          >
            <Pencil size={18} aria-hidden="true" />
            {t("userMenu.editProfile")}
          </Link>
          <button type="button" className={`${styles.item} ${styles.logout}`} role="menuitem" onClick={handleLogout}>
            <LogOut size={18} aria-hidden="true" />
            {t("userMenu.logout")}
          </button>
        </div>
      )}
    </div>
  );
}