import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";
import socket from "../socket"; // <-- Add this import

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      api
        .get("/users/me")
        .then((res) => setUser(res.data))
        .catch(() => localStorage.removeItem("token"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // 👇 Add this useEffect
  useEffect(() => {
    if (user) {
      socket.connect();
      socket.emit("identify", user._id);
    } else {
      socket.disconnect();
    }

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    localStorage.setItem("token", res.data.token);
    setUser(res.data);
  };

  const register = async (name, username, email, password, role) => {
  const res = await api.post("/auth/register", { name, username, email, password, role });
  localStorage.setItem("token", res.data.token);
  setUser(res.data);
};

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}