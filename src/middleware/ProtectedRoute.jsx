//src/middleware/ProtectedRoute.jsx

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import useAuth from "@/hooks/useAuth";
import Login from "@/pages/public/Login";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  const router = useRouter();

  const [loginOpen, setLoginOpen] = useState(true);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <Login
        isOpen={loginOpen}
        onClose={() => {
          setLoginOpen(false);
          router.push("/polls");
        }}
      />
    );
  }

  return children;
};

export default ProtectedRoute;