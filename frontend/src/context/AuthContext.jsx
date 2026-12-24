import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const response = await api.get("/auth/profile");
    setUser(response.data.data.user);
    return response.data.data.user;
  }, []);

  useEffect(() => {
    let active = true;
    api.get("/auth/profile")
      .then((response) => {
        if (active) setUser(response.data.data.user);
      })
      .catch((error) => {
        if (active && error.response?.status === 401) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const authenticate = useCallback(async (endpoint, values) => {
    const response = await api.post(`/auth/${endpoint}`, values);
    const { user: nextUser } = response.data.data;
    setUser(nextUser);
    return nextUser;
  }, []);

  const login = useCallback((values) => authenticate("login", values), [authenticate]);
  const register = useCallback((values) => authenticate("register", values), [authenticate]);
  const logout = useCallback(async () => {
    await api.post("/auth/logout");
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user,
    setUser,
    loading,
    login,
    register,
    logout,
    refreshProfile,
  }), [user, loading, login, register, logout, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider.");
  return value;
}
