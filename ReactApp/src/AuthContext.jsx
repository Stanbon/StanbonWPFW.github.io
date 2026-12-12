import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    try {
      setUser(await api.get("/api/auth/me"));
    } catch (error) {
      if (error.status !== 401) console.error("Sessie ophalen mislukt:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  async function login(email, password) {
    await api.mutate("/api/auth/login", "POST", { email, password });
    await refresh();
  }

  async function register(email, password) {
    await api.mutate("/api/auth/register", "POST", { email, password });
    await login(email, password);
  }

  async function logout() {
    await api.mutate("/api/auth/logout", "POST");
    setUser(null);
  }

  const canEdit = user?.rollen?.some((role) => role === "Editor" || role === "Admin") ?? false;
  const isAdmin = user?.rollen?.includes("Admin") ?? false;

  return <AuthContext.Provider value={{ user, loading, canEdit, isAdmin, login, register, logout, refresh }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
