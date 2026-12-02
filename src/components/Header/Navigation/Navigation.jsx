import { NavLink } from "react-router-dom";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import styles from "./Navigation.module.css";

const baseItems = [
  { key: "nav.home", path: "/home" },
  { key: "nav.about", path: "/about" },
  { key: "nav.contact", path: "/contact" },
];

const roleItems = {
  employer: [
    { key: "employer.nav", path: "/employer" },
    { key: "nav.createProject", path: "/create-project" },
    { key: "chat.nav", path: "/chat" },
  ],
  freelancer: [
    { key: "proposals.my.nav", path: "/my-requests" },
    { key: "pricing.nav", path: "/pricing" },
    { key: "chat.nav", path: "/chat" },
  ],
};

export default function Navigation({ onNavigate }) {
  const { t, localePath } = useLanguage();
  const { user } = useAuth();

  const extra = user ? roleItems[user.role] || [] : [];
  const items = [...baseItems, ...extra];

  return (
    <nav aria-label="main">
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.path}>
            <NavLink
              to={localePath(item.path)}
              onClick={onNavigate}
              className={({ isActive }) =>
                `${styles.link} ${isActive ? styles.active : ""}`
              }
            >
              {t(item.key)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}