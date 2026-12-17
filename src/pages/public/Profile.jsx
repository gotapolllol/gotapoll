//src/pages/public/Profile.jsx

"use client";

import { useEffect, useState } from "react";

import { ShieldCheck, Clock } from "lucide-react";
import { getUserProfile, requestAdminAccess } from "@/api/user.api";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestLoading, setRequestLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getUserProfile();
        setUser(response?.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleAdminRequest = async () => {
    try {
      setRequestLoading(true);

      await requestAdminAccess(user._id);

      // Update local user state or refresh profile
      setUser((prev) => ({
        ...prev,
        adminRequest: true,
      }));
    } catch (error) {
      console.error("Admin request failed:", error);
    } finally {
      setRequestLoading(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center">Loading profile...</div>;
  }

  if (error) {
    return <div className="py-20 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>

        <div className="mt-8 space-y-5">
          <div>
            <p className="text-sm text-slate-500">Email</p>
            <p className="font-semibold text-slate-800">{user?.email}</p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Email Verification</p>
            <span className="text-sm font-semibold text-green-600">
              {user?.isEmailVerified ? "Verified" : "Not verified"}
            </span>
          </div>

          <div>
            <p className="text-sm text-slate-500">Joined</p>
            <p className="font-semibold text-slate-800">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString()
                : "-"}
            </p>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6">
            {user?.role === "administrator" || user?.role === "admin" ? (
              <div className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
                <ShieldCheck size={18} className="mr-2 inline" />
                You already have Admin access.
              </div>
            ) : user?.adminRequest ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                <div className="flex items-center gap-2 font-semibold text-amber-700">
                  <Clock size={19} />
                  Admin Access Request Pending
                </div>

                <p className="mt-2 text-sm leading-6 text-amber-700">
                  Your request has been submitted successfully. Your account
                  role will be updated within 24 hours after approval.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
                <h3 className="text-lg font-bold text-slate-900">
                  Want Admin Access?
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Request administrator access to unlock poll creation
                  permissions. Once your request is approved, you will be able
                  to create and manage your own polls on the platform.
                </p>

                <button
                  onClick={handleAdminRequest}
                  disabled={requestLoading}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ShieldCheck size={18} />

                  {requestLoading
                    ? "Submitting Request..."
                    : "Get Admin Access"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
