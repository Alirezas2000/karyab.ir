import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { initData, userService } from "../services/dataService.js";
import { storage } from "../services/storage.js";
import { demoHash } from "../utils/demoHash.js";

const AuthContext = createContext(null);
const SESSION_KEY = "session";

function loadUser() {
  initData();
  const session = storage.get(SESSION_KEY);
  if (!session?.userId) return null;
  const found = userService.getById(session.userId);
  if (!found || found.blocked) {
    storage.remove(SESSION_KEY);
    return null;
  }
  return found;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);

  const startSession = useCallback((u) => {
    storage.set(SESSION_KEY, { userId: u.id });
    setUser(u);
  }, []);

  const login = useCallback(
    (phone, password) => {
      const found = userService.getByPhone(phone);
      if (!found || found.passwordHash !== demoHash(password)) {
        return { ok: false, error: "invalid" };
      }
      if (found.blocked) return { ok: false, error: "blocked" };
      startSession(found);
      return { ok: true, user: found };
    },
    [startSession]
  );

  const logout = useCallback(() => {
    storage.remove(SESSION_KEY);
    setUser(null);
  }, []);

  const register = useCallback(
    ({ phone, firstName, lastName, passwordHash, role }) => {
      if (userService.getByPhone(phone)) return { ok: false, error: "phoneExists" };
      const created = userService.add({ role, phone, firstName, lastName, passwordHash });
      startSession(created);
      return { ok: true, user: created };
    },
    [startSession]
  );

  const updateProfile = useCallback(
    (changes) => {
      if (!user) return { ok: false, error: "unauthorized" };
      if (changes.phone) {
        const other = userService.getByPhone(changes.phone);
        if (other && other.id !== user.id) return { ok: false, error: "phoneExists" };
      }
      const updated = userService.update(user.id, changes);
      if (!updated) return { ok: false, error: "storage" };
      setUser(updated);
      return { ok: true };
    },
    [user]
  );

  const changePassword = useCallback(
    (currentPassword, newPassword) => {
      if (!user) return { ok: false, error: "unauthorized" };
      if (user.passwordHash !== demoHash(currentPassword)) {
        return { ok: false, error: "wrongCurrent" };
      }
      const updated = userService.update(user.id, { passwordHash: demoHash(newPassword) });
      if (!updated) return { ok: false, error: "storage" };
      setUser(updated);
      return { ok: true };
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      logout,
      register,
      updateProfile,
      changePassword,
    }),
    [user, login, logout, register, updateProfile, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}