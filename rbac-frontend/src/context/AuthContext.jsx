import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { authApi, userApi } from "../api/auth";
import { setAccessToken, registerTokenChangeHandler } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  // Keep local user state in sync whenever the axios layer silently
  // refreshes (or fails to refresh) the access token.
  useEffect(() => {
    registerTokenChangeHandler((token, refreshedUser) => {
      if (!token) {
        setUser(null);
      } else if (refreshedUser) {
        setUser(refreshedUser);
      }
    });
  }, []);

  // On first load, try to exchange the httpOnly refresh cookie for a
  // fresh access token so the session survives a page reload.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await authApi.refresh();
        if (cancelled) return;
        setAccessToken(res.data.accessToken);
        setUser(res.data.user);
      } catch {
        setAccessToken(null);
        setUser(null);
      } finally {
        if (!cancelled) setInitializing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password, twoFactorAuth) => {
    const res = await authApi.login({ email, password, twoFactorAuth });
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await authApi.register({ name, email, password });
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const refreshMe = useCallback(async () => {
    const res = await userApi.me();
    setUser((prev) => ({ ...prev, ...res.data.user }));
    return res.data.user;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      initializing,
      login,
      register,
      logout,
      refreshMe,
      setUser,
    }),
    [user, initializing, login, register, logout, refreshMe]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
