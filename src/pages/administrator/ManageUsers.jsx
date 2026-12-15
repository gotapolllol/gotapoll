//src/pages/administrator/ManageUsers.jsx

"use client";

import { useEffect, useState } from "react";

import {
  Search,
  Users,
  ShieldCheck,
  User,
  UserX,
  X,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Clock,
  MessageSquare,
} from "lucide-react";

import {
  getUserList,
  deactivateUser,
  adminAccessUser,
} from "@/api/user.api";
import AdminMessages from "./AdminMessages";

const USERS_PER_PAGE = 10;

const ManageUsers = () => {  
  const [users, setUsers] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setfilter] = useState({
    role: "all",
    active: "all",
    adminRequest: false,
  });

  const [loading, setLoading] = useState(true);
  const [deactivating, setDeactivating] = useState(false);

  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [statistic, setStatistic] = useState([]);

  const [selectedUser, setSelectedUser] = useState(null);

  const [refreshKey, setRefreshKey] = useState(0);
  const [chatmsg, setChatmsg] = useState(false);

  // Fetch users
  useEffect(() => {
    let isMounted = true;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getUserList(
          page,
          USERS_PER_PAGE,
          search.trim(),
          filter.role,
          filter.active,
          filter.adminRequest,
        );

        if (!isMounted) return;

        const result = response?.data || {};

        const userList = result.users || result.data?.users || [];

        setUsers(userList);

        setStatistic(result.role);

        setTotalUsers(
          result.totalUsers ?? result.pagination?.totalUsers ?? userList.length,
        );

        setTotalPages(
          result.totalPages ??
            result.pagination?.totalPages ??
            Math.max(
              1,
              Math.ceil(
                (result.totalUsers ?? userList.length) / USERS_PER_PAGE,
              ),
            ),
        );
      } catch (err) {
        if (!isMounted) return;

        console.error("Error fetching users:", err);
        setError("Unable to load users. Please try again.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [page, search, refreshKey, filter]);

  // Reset pagination when searching
  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  // Deactivate account
  const handleDeactivate = async () => {
    if (!selectedUser || deactivating) return;

    try {
      setDeactivating(true);
      setError("");

      await deactivateUser(selectedUser._id);

      setSelectedUser(null);

      // Refresh users after successful deactivation
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      console.error("Error deactivating user:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to deactivate this account. Please try again.",
      );
    } finally {
      setDeactivating(false);
    }
  };

  // Role styles
  const roleStyle = (role) => {
    switch (role) {
      case "administrator":
        return "bg-purple-100 text-purple-700";

      case "admin":
        return "bg-indigo-100 text-indigo-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const submitAccess = async (userData) => {
    try {
      setError("");

      await adminAccessUser(userData._id);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to deactivate this account. Please try again.",
      );
    }
  };

  const getRoleIcon = (role) => {
    if (role === "administrator" || role === "admin") {
      return ShieldCheck;
    }

    return User;
  };

  // console.log(user.role === "administrator");

  // console.log(chatmsg)

  if(!chatmsg){
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Users className="text-indigo-600" size={24} />
  
                <span className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                  Administrator Panel
                </span>
              </div>
  
              <h1 className="text-3xl font-bold text-slate-900">Manage Users</h1>
  
              <p className="mt-2 text-slate-500">
                View registered users and manage their account status.
              </p>
            </div>
  
            <button
              onClick={() => {setChatmsg(true)}}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <MessageSquare size={18} />
              Manage Messages
            </button>
          </div>
  
          {/* Statistics */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                label: "Total Users",
                role: "user",
                color: "text-blue-600",
              },
              {
                label: "Admins",
                role: "admin",
                color: "text-indigo-600",
              },
              {
                label: "Administrators",
                role: "administrator",
                color: "text-purple-600",
              },
            ].map((item) => {
              const stat = statistic.find((s) => s._id === item.role);
  
              return (
                <div
                  key={item.role}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <p className="text-sm text-slate-500">{item.label}</p>
  
                  <h2 className={`mt-2 text-2xl font-bold ${item.color}`}>
                    {stat?.count || 0}
                  </h2>
                </div>
              );
            })}
          </div>
  
          {/* Search and Filter */}
          <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
  
              <input
                type="text"
                placeholder="Search users by email..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
  
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={filter?.adminRequest || false}
                onChange={(e) => {
                  setfilter((prev) => ({
                    ...prev,
                    adminRequest: e.target.checked,
                    role: e.target.checked ? "user" : "all",
                  }));
                }}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Admin Access Request
            </label>
  
            <select
              value={filter.active}
              onChange={(e) => {
                setfilter((prev) => ({ ...prev, active: e.target.value }));
              }}
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
            >
              <option value="all">All user</option>
              <option value="true">Active</option>
              <option value="false">In Active</option>
            </select>
  
            {!filter?.adminRequest && (
              <select
                value={filter.role}
                onChange={(e) => {
                  setfilter((prev) => ({ ...prev, role: e.target.value }));
                }}
                className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
              >
                <option value="all">All Roles</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="administrator">Administrator</option>
              </select>
            )}
          </div>
  
          {/* Error */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}
  
          {/* Users Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-5 sm:px-6">
              <h2 className="font-bold text-slate-900">Registered Users</h2>
  
              <span className="rounded-lg bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                {totalUsers} Users
              </span>
            </div>
  
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Account Status</th>
                    <th className="px-6 py-4">Account Access</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
  
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-6 py-12 text-center text-slate-500"
                      >
                        Loading users...
                      </td>
                    </tr>
                  ) : users.length > 0 ? (
                    users.map((userData) => {
                      const RoleIcon = getRoleIcon(userData.role);
  
                      return (
                        <tr
                          key={userData._id}
                          className="transition hover:bg-slate-50"
                        >
                          {/* UserData */}
                          <td className="whitespace-nowrap px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold uppercase text-indigo-700">
                                {userData.email?.charAt(0) || "U"}
                              </div>
  
                              <span className="font-medium text-slate-800">
                                {userData.email}
                              </span>
                            </div>
                          </td>
  
                          {/* Role */}
                          <td className="whitespace-nowrap px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${roleStyle(userData.role)}`}
                            >
                              <RoleIcon size={14} />
                              {userData.role}
                            </span>
                          </td>
  
                          {/* UserData Active/Inactive */}
                          <td className="whitespace-nowrap px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                userData.isActive
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  userData.isActive
                                    ? "bg-emerald-500"
                                    : "bg-red-500"
                                }`}
                              />
  
                              {userData.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
  
                          {/* Account Access */}
                          <td className="whitespace-nowrap px-6 py-4">
                            {userData.role === "administrator" ||
                            userData.role === "admin" ? (
                              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                                <ShieldCheck size={14} />
                                Already Admin
                              </span>
                            ) : userData.adminRequest ? (
                              <button
                                type="button"
                                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                                onClick={() => {
                                  submitAccess(userData);
                                }}
                              >
                                <ShieldCheck size={14} />
                                Approved
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                                <Clock size={14} />
                                Waiting for User
                              </span>
                            )}
                          </td>
  
                          {/* Actions */}
                          <td className="whitespace-nowrap px-6 py-4">
                            <div className="flex justify-end">
                              <button
                                onClick={() => {
                                  setSelectedUser(userData);
                                }}
                                title={
                                  userData.isActive
                                    ? "Deactivate Account"
                                    : "Activate Account"
                                }
                                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                                  userData.isActive
                                    ? "border-red-100 text-red-600 hover:bg-red-50"
                                    : "border-emerald-100 text-emerald-600 hover:bg-emerald-50"
                                }`}
                              >
                                <UserX size={17} />
                                <span>
                                  {userData.isActive ? "Deactivate" : "Activate"}
                                </span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-6 py-12 text-center text-slate-500"
                      >
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
  
            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 px-6 py-4 sm:flex-row">
                <p className="text-sm text-slate-500">
                  Page {page} of {totalPages}
                </p>
  
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={page === 1}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>
  
                  <button
                    onClick={() =>
                      setPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={page === totalPages}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
  
        {/* Activate / Deactivate Confirmation Modal */}
        {selectedUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
            <div
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="mb-5 flex items-center justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${
                    selectedUser.isActive ? "bg-red-100" : "bg-emerald-100"
                  }`}
                >
                  {selectedUser.isActive ? (
                    <AlertTriangle size={24} className="text-red-600" />
                  ) : (
                    <ShieldCheck size={24} className="text-emerald-600" />
                  )}
                </div>
  
                <button
                  onClick={() => setSelectedUser(null)}
                  disabled={deactivating}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>
  
              {/* Modal Content */}
              <h2 className="text-xl font-bold text-slate-900">
                {selectedUser.isActive
                  ? "Deactivate Account?"
                  : "Activate Account?"}
              </h2>
  
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {selectedUser.isActive
                  ? "Are you sure you want to deactivate this account? The user will no longer be able to access their account."
                  : "Are you sure you want to activate this account? The user will regain access to their account."}
              </p>
  
              {/* User Details */}
              <div className="mt-4 rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">User Email</p>
  
                <p className="mt-1 break-all font-semibold text-slate-800">
                  {selectedUser.email}
                </p>
  
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Current Status</span>
  
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedUser.isActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {selectedUser.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
  
              {/* Modal Actions */}
              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={() => setSelectedUser(null)}
                  disabled={deactivating}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
  
                <button
                  onClick={handleDeactivate}
                  disabled={deactivating}
                  className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    selectedUser.isActive
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  {selectedUser.isActive ? (
                    <UserX size={17} />
                  ) : (
                    <ShieldCheck size={17} />
                  )}
  
                  {deactivating
                    ? "Please wait..."
                    : selectedUser.isActive
                      ? "Yes, Deactivate"
                      : "Yes, Activate"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
  
    );
  }else{
    return (
      <AdminMessages chatmsg={chatmsg} setChatmsg={setChatmsg} />
    )
  }
};

export default ManageUsers;