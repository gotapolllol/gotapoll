//src/pages/public/Login.jsx


"use client";

import { useState } from "react";
import {
  X,
  Mail,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

import { sendOtp } from "@/api/auth.api";
import useAuth from "@/hooks/useAuth";

const Login = ({ isOpen, onClose, onLoginSuccess }) => {
  const { login } = useAuth();

  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const resetModal = () => {
    setStep("email");
    setEmail("");
    setOtp("");
    setError("");
    onClose?.();
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      await sendOtp({ email });

      setStep("otp");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to send OTP"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const user = await login(email, otp);

      // Close popup after successful login
      resetModal();

      // Optional callback after successful login
      onLoginSuccess?.(user);

    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid OTP"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">

        {/* Close Button */}
        <button
          type="button"
          onClick={resetModal}
          className="absolute right-5 top-5 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
        >
          <X size={20} />
        </button>

        {/* Icon */}
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
          {step === "email" ? (
            <Mail size={27} />
          ) : (
            <ShieldCheck size={27} />
          )}
        </div>

        {/* EMAIL STEP */}
        {step === "email" ? (
          <>
            <h2 className="text-2xl font-bold text-gray-900">
              Login to Gotapoll
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Enter your email address. We'll send you a one-time password.
            </p>

            <form onSubmit={handleSendOtp} className="mt-7">

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />

              {error && (
                <p className="mt-3 text-sm text-red-500">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-6 w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? "Sending OTP..." : "Continue"}
              </button>

            </form>
          </>
        ) : (

          /* OTP VERIFICATION STEP */
          <>
            <h2 className="text-2xl font-bold text-gray-900">
              Verify your email
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              We've sent a one-time password to{" "}
              <span className="font-medium text-gray-800">
                {email}
              </span>
            </p>

            <form onSubmit={handleVerifyOtp} className="mt-7">

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Enter OTP
              </label>

              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, ""))
                }
                placeholder="Enter OTP"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-center text-xl tracking-[0.5em] outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />

              {error && (
                <p className="mt-3 text-sm text-red-500">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-6 w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>

            </form>

            {/* Change Email */}
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setOtp("");
                setError("");
              }}
              className="mt-5 flex w-full items-center justify-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              <ArrowLeft size={16} />
              Change email address
            </button>
          </>
        )}

      </div>
    </div>
  );
};

export default Login;
