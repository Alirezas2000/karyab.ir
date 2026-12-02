import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useAdminAuth } from "../contexts/AdminAuthContext.jsx";
import { useLanguage } from "../contexts/LanguageContext.jsx";

// صفحه‌هایی که فقط مهمان‌ها می‌بینند (ورود و ثبت‌نام)
export function GuestOnly() {
  const { user } = useAuth();
  const { localePath } = useLanguage();
  const location = useLocation();
  if (user) {
    return <Navigate to={location.state?.from || localePath("/home")} replace />;
  }
  return <Outlet />;
}

// صفحه‌هایی که فقط کاربر واردشده می‌بیند
export function RequireAuth() {
  const { user } = useAuth();
  const { localePath } = useLanguage();
  const location = useLocation();
  if (!user) {
    return (
      <Navigate
        to={localePath("/login")}
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }
  return <Outlet />;
}

// صفحه‌هایی که فقط یک نقش مشخص می‌بیند (مثلاً employer)
export function RequireRole({ role }) {
  const { user } = useAuth();
  const { localePath } = useLanguage();
  const location = useLocation();
  if (!user) {
    return (
      <Navigate
        to={localePath("/login")}
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }
  if (user.role !== role) {
    return <Navigate to={localePath("/home")} replace />;
  }
  return <Outlet />;
}

// صفحه‌های پنل ادمین؛ بدون ورود ادمین به صفحه ورود مستقل می‌روند
export function RequireAdmin() {
  const { admin } = useAdminAuth();
  const { localePath } = useLanguage();
  if (!admin) return <Navigate to={localePath("/admin")} replace />;
  return <Outlet />;
}