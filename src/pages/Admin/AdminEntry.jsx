import { Navigate } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAdminAuth } from "../../contexts/AdminAuthContext.jsx";
import AdminLogin from "./AdminLogin.jsx";

// آدرس /fa/admin: اگر ادمین وارد شده باشد داشبورد، وگرنه صفحه ورود
export default function AdminEntry() {
  const { admin } = useAdminAuth();
  const { localePath } = useLanguage();
  if (admin) return <Navigate to={localePath("/admin/dashboard")} replace />;
  return <AdminLogin />;
}