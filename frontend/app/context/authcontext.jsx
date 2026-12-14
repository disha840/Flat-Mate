
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import api from "@/axios/api"

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Login
  const login = (userData) => {
    setUser(userData);
  };

  // Logout
  const logout = async () => {
    try {
      await api.post(
        "http://localhost:4000/user/logout",
        {},
        { withCredentials: true }
      );

      setUser(null);
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  // Check Auth
  const checkAuth = async () => {
    try {
      const { data } = await api.get(
        "http://localhost:4000/user/check-auth",
        { withCredentials: true }
      );

      if (data.success) {
        setUser(data.user);
        console.log(data.user)
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
      console.log(error)
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        login,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom Hook (Optional)
export function useAuth() {
  return useContext(AuthContext);
}
