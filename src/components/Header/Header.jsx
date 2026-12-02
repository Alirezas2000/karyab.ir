import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import Logo from "./Logo/Logo.jsx";
import Navigation from "./Navigation/Navigation.jsx";
import LanguageSwitcher from "./LanguageSwitcher/LanguageSwitcher.jsx";
import UserMenu from "./UserMenu/UserMenu.jsx";
import styles from "./Header.module.css";

export default function Header() {
  const { t, localePath } = useLanguage();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Logo />

        <div className={`${styles.navWrap} ${open ? styles.open : ""}`}>
          <Navigation onNavigate={close} />
          <div className={styles.auth}>
            {user ? (
              <UserMenu onNavigate={close} />
            ) : (
              <>
                <Link to={localePath("/login")} className={styles.btnGhost} onClick={close}>
                  {t("nav.login")}
                </Link>
                <Link to={localePath("/register")} className={styles.btnPrimary} onClick={close}>
                  {t("nav.register")}
                </Link>
              </>
            )}
          </div>
        </div>

        <div className={styles.actions}>
          <LanguageSwitcher />
          <button
            type="button"
            className={styles.burger}
            onClick={() => setOpen((v) => !v)}
            aria-label={t("nav.menu")}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}