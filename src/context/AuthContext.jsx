//src/context/AuthContext.jsx

"use client";

import { createContext, useCallback, useEffect, useState } from "react";

import { logoutAPI, verifyOtp as verifyOtpApi } from "@/api/auth.api";
import { getUserProfile } from "@/api/user.api";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch logged-in user using HTTP-only cookie
  const fetchUser = useCallback(async () => {
    try {
      const rawData = JSON.parse(localStorage.getItem("user"));
      if (rawData._id) {
        const response = await getUserProfile();

        setUser(response.data);
        localStorage.setItem("user", JSON.stringify(response.data));
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Check authentication on application load
  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // Handle unauthorized API responses
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);

    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, []);

  // Login using OTP
  const login = async (email, otp) => {
    const response = await verifyOtpApi({
      email,
      otp,
    });

    const userData = response.data.user;

    // Backend sets HTTP-only authentication cookie
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));

    return userData;
  };

  // Logout
  const logout = async () => {
    try {
      await logoutAPI();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("user");
      setUser(null);
      window.location.assign("/");
    }
  };

  const role = user?.role?.toLowerCase();

  const isAdmin = role === "admin";

  const isadministrator = ["admin", "administrator"].includes(role);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin,
        isadministrator,
        login,
        logout,
        fetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
