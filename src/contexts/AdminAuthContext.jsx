import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { getAdminAccount } from "../services/adminService.js";
import { sessionStore } from "../services/storage.js";

const AdminAuthContext = createContext(null);
const SESSION_KEY = "admin_session";

function toPublic(account) {
  return { username: account.username, displayName: account.displayName };
}

export function AdminAuthProvider({ children }) {
  // نشست ادمین فقط تا بستن تب نگه داشته می‌شود (sessionStorage)
  const [admin, setAdmin] = useState(() => {
    const account = getAdminAccount();
    const session = sessionStore.get(SESSION_KEY);
    return session?.username === account.username ? toPublic(account) : null;
  });

  const login = useCallback((username, password) => {
    const account = getAdminAccount();
    if (username.trim() !== account.username || password !== account.password) {
      return { ok: false, error: "invalid" };
    }
    sessionStore.set(SESSION_KEY, { username: account.username });
    const publicAccount = toPublic(account);
    setAdmin(publicAccount);
    return { ok: true, admin: publicAccount };
  }, []);

  const logout = useCallback(() => {
    sessionStore.remove(SESSION_KEY);
    setAdmin(null);
  }, []);

  const value = useMemo(() => ({ admin, login, logout }), [admin, login, logout]);

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  return ctx;
}