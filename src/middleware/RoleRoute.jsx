//src/middleware/RoleRoute.jsx

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import useAuth from "@/hooks/useAuth";
import Login from "@/components/pages/public/Login";

const RoleRoute = ({ allowedRoles, children }) => {
  const { user, loading } = useAuth();

  const router = useRouter();

  const [loginOpen, setLoginOpen] = useState(true);

  const role = user?.role?.toLowerCase();

  const hasAccess = allowedRoles.includes(role);

  useEffect(() => {
    if (!loading && user && !hasAccess) {
      router.replace("/polls");
    }
  }, [loading, user, hasAccess, router]);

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

  if (!hasAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  return children;
};

export default RoleRoute;