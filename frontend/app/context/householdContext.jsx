
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import api from "@/axios/api";
import { useAuth } from "./authcontext";

const HouseholdContext = createContext(null);

export function HouseholdProvider({ children }) {
  const { user, authLoading } = useAuth();

  const [currentHousehold, setCurrentHousehold] = useState(null);
  const [householdLoading, setHouseholdLoading] = useState(true);

  // Household ID
  const householdId = currentHousehold?._id || null;

  const role = currentHousehold?.role || null;

  const permissions = currentHousehold?.permissions || [];
   
  const hasPermission = (permission) => {
  return permissions.includes(permission);
  };

  const hasAnyPermission = (requiredPermissions) => {
  return requiredPermissions.some(permission =>
    permissions.includes(permission)
  );
};
  const hasAllPermissions = (requiredPermissions) => {
  return requiredPermissions.every(permission =>
    permissions.includes(permission)
  );
};


  useEffect(() => {
    if (householdId) {
      localStorage.setItem("householdId", householdId);
    } else {
      localStorage.removeItem("householdId");
    }
  }, [householdId]);

  // Enter Household
  const enterHousehold = async (id) => {
    try {
      if (
        currentHousehold &&
        currentHousehold._id.toString() !== id.toString()
      ) {
        return {
          success: false,
          message:
            "Please exit your current household before entering another household.",
        };
      }

      if (
        currentHousehold &&
        currentHousehold._id.toString() === id.toString()
      ) {
        return {
          success: true,
          data: currentHousehold,
        };
      }

      const { data } = await api.post(
        `/households/enter/${id}`,
        {},
        { withCredentials: true }
      );

      if (data.success) {
        setCurrentHousehold(data.currentHousehold);

        return {
          success: true,
          data: data.currentHousehold,
        };
      }

      return {
        success: false,
        message: data.message,
      };

    } catch (error) {
      console.log("Enter household error:", error);

      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Unable to enter household",
      };
    }
  };

  // Restore Current Household
  const loadCurrentHousehold = useCallback(async () => {
    try {
      const { data } = await api.get(
        "/households/get-current-household",
        { withCredentials: true }
      );

      if (data.success) {
        console.log(data)
        setCurrentHousehold(data.currentHousehold);
      } else {
        setCurrentHousehold(null);
      }

    } catch (error) {
      console.log("Load household error:", error);
      setCurrentHousehold(null);

    } finally {
      setHouseholdLoading(false);
    }
  }, []);

  // Clear Household
  const clearHousehold = () => {
    setCurrentHousehold(null);
  };

  // Exit Household
  const exitHousehold = async () => {
    try {
      const { data } = await api.post(
        "/households/exit",
        {},
        { withCredentials: true }
      );

      if (data.success) {
        setCurrentHousehold(null);

        return {
          success: true,
          message: data.message,
        };
      }

      return {
        success: false,
        message: data.message,
      };

    } catch (error) {
      console.log("Exit household error:", error);

      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Unable to exit household",
      };
    }
  };

  // Load household after authentication
  useEffect(() => {
    if (authLoading) return;

    if (user) {
      setHouseholdLoading(true);
      loadCurrentHousehold();
    } else {
      setCurrentHousehold(null);
      setHouseholdLoading(false);
    }
  }, [user, authLoading, loadCurrentHousehold]);

  return (
    <HouseholdContext.Provider
      value={{
        currentHousehold,
        householdId,
        householdLoading,
        enterHousehold,
        clearHousehold,
        loadCurrentHousehold,
        exitHousehold,
         permissions,
          role,
        hasPermission,
       hasAnyPermission,
        hasAllPermissions,


      }}
    >
      {children}
    </HouseholdContext.Provider>
  );
}

// Custom Hook
export function useHousehold() {
  const context = useContext(HouseholdContext);

  if (!context) {
    throw new Error(
      "useHousehold must be used inside HouseholdProvider"
    );
  }

  return context;
}