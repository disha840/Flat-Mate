
"use client";

import { useState } from "react";
import api from "@/axios/api";
import ResetPassword from "../components/reset-password";

export default function VerifyOTP({ email, onClose, onBackToLogin }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;
    const updatedOTP = [...otp];
    updatedOTP[index] = value;
    setOtp(updatedOTP);
    setError("");
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    const enteredOTP = otp.join("");

    if (enteredOTP.length !== 6) {
      setError("Please enter complete 6 digit OTP");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await api.post(
        "/user/verify-otp",
        {
          email,
          otp: enteredOTP,
        },
        {
          withCredentials: true,
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message);

        setTimeout(() => {
          setShowResetPassword(true);
        }, 800);
      }
    } catch (error) {
      setError(
        error.response?.data?.message || "OTP verification failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // Open Reset Password Popup
  if (showResetPassword) {
    return (
      <ResetPassword
        onClose={onClose}
        email={email}
        onBackToLogin={onBackToLogin}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-white/50 bg-white p-8 shadow-2xl animate-in fade-in zoom-in duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-500 transition hover:bg-red-50 hover:text-red-500"
        >
          ×
        </button>

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DDF2E7] text-3xl">
            ✉
          </div>

          <h1 className="text-2xl font-extrabold text-gray-800">
            Verify OTP
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Enter the 6-digit OTP sent to your email.
          </p>

          <p className="mt-2 text-sm font-semibold text-[#176B50]">
            {email}
          </p>
        </div>

        {/* OTP Form */}
        <form onSubmit={handleVerifyOTP}>
          <div className="mb-6 flex justify-center gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) =>
                  handleChange(e.target.value, index)
                }
                className="h-12 w-11 rounded-xl border border-gray-300 text-center text-xl font-semibold text-gray-800 outline-none transition focus:border-[#176B50] focus:ring-2 focus:ring-[#DDF2E7]"
              />
            ))}
          </div>

          {error && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-center text-sm text-red-500">
              {error}
            </p>
          )}

          {success && (
            <p className="mb-4 rounded-lg bg-green-50 p-3 text-center text-sm text-green-600">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#176B50] py-3.5 font-bold text-white shadow-lg shadow-[#176B50]/20 transition hover:bg-[#12563F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify OTP →"}
          </button>
        </form>

        <div className="mt-6 border-t border-gray-100 pt-5 text-center">
          <button
            type="button"
            onClick={onBackToLogin || onClose}
            className="text-sm font-bold text-[#176B50] hover:underline"
          >
            ← Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}
