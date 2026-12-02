import { BrowserRouter } from "react-router-dom";
import { LanguageProvider } from "./contexts/LanguageContext.jsx";
import { ToastProvider } from "./contexts/ToastContext.jsx";
import { DataProvider } from "./contexts/DataContext.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import { AdminAuthProvider } from "./contexts/AdminAuthContext.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";

// "/karyab/" باید به "/karyab" و "/" باید به "/" تبدیل شود
const basename = import.meta.env.BASE_URL.replace(/\/+$/, "") || "/";

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <LanguageProvider>
        <ToastProvider>
          <DataProvider>
            <AuthProvider>
              <AdminAuthProvider>
                <AppRoutes />
              </AdminAuthProvider>
            </AuthProvider>
          </DataProvider>
        </ToastProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}