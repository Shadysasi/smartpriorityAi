import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("sp_user")); } catch { return null; } });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem("sp_token");
    if (!token) { setLoading(false); return; }
    api.get("/auth/me").then(r => { setUser(r.data.user); localStorage.setItem("sp_user", JSON.stringify(r.data.user)); }).catch(() => { localStorage.removeItem("sp_token"); localStorage.removeItem("sp_user"); setUser(null); }).finally(() => setLoading(false));
  }, []);
  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("sp_token", data.token); localStorage.setItem("sp_user", JSON.stringify(data.user)); setUser(data.user);
  };
  const register = async payload => {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("sp_token", data.token); localStorage.setItem("sp_user", JSON.stringify(data.user)); setUser(data.user);
  };
  const logout = () => { localStorage.removeItem("sp_token"); localStorage.removeItem("sp_user"); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
