

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";

import { useRouter, usePathname } from "next/navigation";
import api from "@/axios/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const router = useRouter();
  const pathname = usePathname();

  const authRequestIdRef = useRef(0);

  // Login
  const login = useCallback((userData) => {
    authRequestIdRef.current++;

    setUser(userData);
    setAuthLoading(false);
  }, []);

  // Logout
  const logout = useCallback(async () => {
    authRequestIdRef.current++;

    try {
      await api.post(
        "/user/logout",
        {},
        {
          timeout: 8000,
        }
      );
    } catch (error) {
      console.log("LOGOUT ERROR:", error);
    } finally {
      setUser(null);
      setAuthLoading(false);
      router.replace("/");
    }
  }, [router]);

  // Check Auth
  const checkAuth = useCallback(async () => {
    const currentRequestId = ++authRequestIdRef.current;

    try {
      const { data } = await api.get(
        "/user/check-auth",
        {
          timeout: 8000,
        }
      );

      if (currentRequestId !== authRequestIdRef.current) return;

      if (data.success) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      if (currentRequestId !== authRequestIdRef.current) return;

      console.log("CHECK AUTH API ERROR:", error);
      setUser(null);
    } finally {
      if (currentRequestId === authRequestIdRef.current) {
        setAuthLoading(false);
      }
    }
  }, []);

  // Initial Auth Check
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Role-based redirect only on public pages
  useEffect(() => {
    if (authLoading || !user) return;

    const isPublicLandingPage =
      pathname === "/" || pathname === "/login";

    if (!isPublicLandingPage) return;

    if (user.platformRole === "superadmin") {
      router.replace("/admin/dashboard");
    } else {
      router.replace("/households");
    }
  }, [user, authLoading, pathname, router]);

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
