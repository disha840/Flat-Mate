
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import api from "@/axios/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  console.log("1. AUTH PROVIDER RENDERED");

  // Login
  const login = (userData) => {
    console.log("LOGIN CALLED:", userData);
    setUser(userData);
  };

  // Logout
  const logout = async () => {
    console.log("LOGOUT REQUEST STARTED");

    try {
      await api.post(
        "http://localhost:4000/user/logout",
        {},
        { withCredentials: true }
      );

      console.log("LOGOUT SUCCESS");
      setUser(null);
    } catch (error) {
      console.log("LOGOUT ERROR:", error);
    }
  };

  // Check Auth
  const checkAuth = async () => {
    console.log("3. CHECK AUTH FUNCTION CALLED");

    try {
      console.log("4. CHECK AUTH API REQUEST STARTED");

      const { data } = await api.get(
        "http://localhost:4000/user/check-auth",
        { withCredentials: true }
      );

      console.log("5. CHECK AUTH API RESPONSE:", data);

      if (data.success) {
        setUser(data.user);
        console.log("6. USER SET SUCCESSFULLY:", data.user);
      } else {
        setUser(null);
        console.log("6. USER NOT AUTHENTICATED");
      }
    } catch (error) {
      console.log("CHECK AUTH API ERROR:", error);
      console.log("ERROR RESPONSE:", error.response);
      setUser(null);
    } finally {
      setAuthLoading(false);
      console.log("7. AUTH LOADING COMPLETED");
    }
  };

  useEffect(() => {
    console.log("2. AUTH PROVIDER MOUNTED");

    checkAuth();

    return () => {
      console.log("AUTH PROVIDER UNMOUNTED");
    };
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

export function useAuth() {
  return useContext(AuthContext);
}
