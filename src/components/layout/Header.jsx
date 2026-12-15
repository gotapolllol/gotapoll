//src/components/layout/Header.jsx

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LogOut,
  Vote,
  Home,
  ShieldCheck,
  Users,
  PlusCircle,
  ClipboardList,
  Tag,
} from "lucide-react";

import useAuth from "@/hooks/useAuth";
import Login from "@/pages/public/Login";

const Header = () => {
  const { user, isAuthenticated, logout } = useAuth();

  const [loginOpen, setLoginOpen] = useState(false);

  const pathname = usePathname();

  const role = user?.role?.toLowerCase();

  const isAdmin = role === "admin";
  const isAdministrator = role === "administrator";

  const hasAdminAccess = isAdmin || isAdministrator;

  const navClass = (path, exact = false) => {
    const isActive = exact
      ? pathname === path
      : pathname === path || pathname.startsWith(`${path}/`);

    return `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-indigo-50 text-indigo-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          {/* Logo */}
          <Link to="/" href="/" className="flex items-center gap-2">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl
                            bg-indigo-600 text-white
                            shadow-[0_0_8px_rgba(99,102,241,0.35),0_8px_25px_rgba(79,70,229,0.45),0_15px_35px_rgba(79,70,229,0.18)]
                            border border-indigo-400/30
                            transition-all duration-500
                            hover:-translate-y-1
                            hover:shadow-[0_0_12px_rgba(129,140,248,0.5),0_10px_30px_rgba(79,70,229,0.55),0_20px_40px_rgba(79,70,229,0.25)]"
            >
              <Vote size={23} strokeWidth={2.2} />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Gota<span className="text-indigo-600">poll</span>
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden items-center gap-2 md:flex">
            <Link href="/" className={navClass("/", true)}>
              <Home size={17} />
              Home
            </Link>

            <Link href="/polls" className={navClass("/polls")}>
              <Vote size={17} />
              Explore Polls
            </Link>

            {/* Admin Navigation */}
            {hasAdminAccess && (
              <>
                {/* <Link href="/admin" className={navClass("/admin", true)}>
                  <ShieldCheck size={17} />
                  Admin Dashboard
                </Link> */}

                <Link
                  href="/admin/polls"
                  className={navClass("/admin/polls", true)}
                >
                  <ClipboardList size={17} />
                  Manage Polls
                </Link>

                <Link
                  href="/admin/polls/create"
                  className={navClass("/admin/polls/create")}
                >
                  <PlusCircle size={17} />
                  Create Poll
                </Link>
              </>
            )}

            {/* Administrator Navigation */}
            {isAdministrator && (
              <>
                <Link
                  href="/administrator/category"
                  className={navClass("/administrator/category")}
                >
                  <Tag size={17} />
                  Categories
                </Link>

                <Link
                  href="/administrator/users"
                  className={navClass("/administrator/users")}
                >
                  <Users size={17} />
                  Manage Users
                </Link>
              </>
            )}
          </nav>

          {/* Authentication */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  href="/profile"
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-1.5 transition ${
                    pathname === "/profile"
                      ? "border-indigo-300 bg-indigo-100 ring-2 ring-indigo-200"
                      : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50"
                  }`}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold uppercase text-indigo-700">
                    {user?.email?.charAt(0) || "U"}
                  </div>

                  <div className="hidden sm:block">
                    <p className="text-sm font-semibold text-slate-800">
                      {user?.email?.split("@")[0] || "User"}
                    </p>

                    <p className="text-xs capitalize text-slate-500">
                      {role || "Member"}
                    </p>
                  </div>
                </Link>

                <button
                  onClick={logout}
                  title="Logout"
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut size={17} />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setLoginOpen(true)}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Login OTP Popup */}
      <Login isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
};

export default Header;
