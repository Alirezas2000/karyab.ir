import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import fa from "../locales/fa.json";
import en from "../locales/en.json";
import adminFa from "../locales/admin.fa.json";
import adminEn from "../locales/admin.en.json";
import {
  getByPath,
  getLangFromPath,
  getStoredLang,
  interpolate,
  storeLang,
} from "../utils/i18n";

const dictionaries = {
  fa: { ...fa, admin: adminFa },
  en: { ...en, admin: adminEn },
};
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();

  const lang = getLangFromPath(pathname) || getStoredLang();
  const dir = lang === "fa" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = getByPath(dictionaries[lang], "meta.title") || "Karyab";
    storeLang(lang);
  }, [lang, dir]);

  const t = useCallback(
    (key, params) => {
      const value =
        getByPath(dictionaries[lang], key) ?? getByPath(dictionaries.fa, key) ?? key;
      return typeof value === "string" ? interpolate(value, params) : value;
    },
    [lang]
  );

  const localePath = useCallback(
    (path = "/home") => `/${lang}${path.startsWith("/") ? path : `/${path}`}`,
    [lang]
  );

  const switchLang = useCallback(
    (target) => {
      if (target === lang) return;
      const segments = pathname.split("/").filter(Boolean);
      if (getLangFromPath(pathname)) {
        segments[0] = target;
      } else {
        segments.unshift(target);
      }
      navigate({ pathname: "/" + segments.join("/"), search, hash });
    },
    [lang, pathname, search, hash, navigate]
  );

  const value = useMemo(
    () => ({ lang, dir, t, localePath, switchLang }),
    [lang, dir, t, localePath, switchLang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}