//src/context/AuthContext.jsx

"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";

import api from "@/api/axios";
import { verifyOtp as verifyOtpApi } from "@/api/auth.api";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch logged-in user
  const fetchUser = useCallback(async () => {
    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await api.get("/users/profile");

      setUser(response.data);

      localStorage.setItem(
        "user",
        JSON.stringify(response.data)
      );
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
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
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
    };

    window.addEventListener(
      "auth:unauthorized",
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        "auth:unauthorized",
        handleUnauthorized
      );
    };
  }, []);

  // Login using OTP
  const login = async (email, otp) => {
    const response = await verifyOtpApi({
      email,
      otp,
    });

    const {
      token: newToken,
      user: userData,
    } = response.data;

    // console.log(response)
    // console.log(newToken)
    // console.log(userData)

    localStorage.setItem("token", newToken);

    localStorage.setItem(
      "user",
      JSON.stringify(userData)
    );

    setUser(userData);

    return userData;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);

    window.location.assign("/");
  };

  const isAdmin = [
    "admin",
    "administrator",
  ].includes(user?.role);

  const isadministrator =
    user?.role === "administrator";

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