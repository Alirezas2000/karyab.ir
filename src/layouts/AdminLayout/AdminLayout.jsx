import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Briefcase,
  Building2,
  ChartColumn,
  Globe,
  Laptop,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Send,
  Settings,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAdminAuth } from "../../contexts/AdminAuthContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { localized } from "../../utils/format.js";
import "../../styles/admin.css";
import styles from "./AdminLayout.module.css";

const MENU = [
  { key: "dashboard", path: "/admin/dashboard", Icon: LayoutDashboard },
  { key: "employers", path: "/admin/employers", Icon: Building2 },
  { key: "freelancers", path: "/admin/freelancers", Icon: Laptop },
  { key: "projects", path: "/admin/projects", Icon: Briefcase },
  { key: "requests", path: "/admin/requests", Icon: Send },
  { key: "messages", path: "/admin/messages", Icon: Mail },
  { key: "reviews", path: "/admin/reviews", Icon: Star },
  { key: "stats", path: "/admin/stats", Icon: ChartColumn },
  { key: "settings", path: "/admin/settings", Icon: Settings },
];

export default function AdminLayout() {
  const { t, lang, localePath, switchLang } = useLanguage();
  const { admin, logout } = useAdminAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);
  const otherLang = lang === "fa" ? "en" : "fa";

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleLogout = () => {
    close();
    navigate(localePath("/admin"), { replace: true });
    logout();
    toast.info(t("admin.login.loggedOut"));
  };

  const adminName = localized(admin?.displayName, lang);

  return (
    <div className={`admin-theme ${styles.root}`}>
      <aside
        id="admin-sidebar"
        className={`${styles.sidebar} ${open ? styles.open : ""}`}
        aria-label={t("admin.panelTitle")}
      >
        <div className={styles.brand}>
          <span className={styles.brandIcon}>
            <ShieldCheck size={20} aria-hidden="true" />
          </span>
          <span>{t("admin.brand")}</span>
        </div>

        <nav className={styles.nav}>
          <ul>
            {MENU.map(({ key, path, Icon }) => (
              <li key={key}>
                <NavLink
                  to={localePath(path)}
                  onClick={close}
                  className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{t(`admin.nav.${key}`)}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <button type="button" className={styles.logout} onClick={handleLogout}>
          <LogOut size={18} aria-hidden="true" />
          <span>{t("admin.nav.logout")}</span>
        </button>
      </aside>

      {open && (
        <button
          type="button"
          className={styles.overlay}
          aria-label={t("admin.closeMenu")}
          onClick={close}
        />
      )}

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topStart}>
            <button
              type="button"
              className={styles.burger}
              onClick={() => setOpen((v) => !v)}
              aria-label={t("admin.openMenu")}
              aria-expanded={open}
              aria-controls="admin-sidebar"
            >
              <Menu size={20} aria-hidden="true" />
            </button>
            <strong className={styles.panelTitle}>{t("admin.panelTitle")}</strong>
          </div>

          <div className={styles.topEnd}>
            <Link to={localePath("/home")} className={styles.siteLink}>
              {t("admin.backToSite")}
            </Link>
            <button type="button" className={styles.langBtn} onClick={() => switchLang(otherLang)}>
              <Globe size={16} aria-hidden="true" />
              {t(`lang.${otherLang}`)}
            </button>
            <span className={styles.adminChip}>
              <span className={styles.avatar}>{String(adminName).charAt(0)}</span>
              <span className={styles.adminName}>{adminName}</span>
            </span>
          </div>
        </header>

        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}