

"use client";

import { useState } from "react";
import api from "@/axios/api";

export default function ResetPassword({ onClose,email ,onBackToLogin}) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!password || !confirmPassword) {
      return setError("Please fill in both password fields");
    }

    if (password.length < 8) {
      return setError("Password must be at least 8 characters");
    }

    if (password !== confirmPassword) {
      return setError("Passwords do not match");
    }

    try {
      setLoading(true);

      const response = await api.post(
        "/user/reset-password",
        {
          newPassword: password,
          email:email,
          confirmPassword,
        },
        {
          withCredentials: true,
        }
      );

      if (response.data.success) {
        setSuccess(response.data.message || "Password reset successfully!");

        setTimeout(() => {
          onBackToLogin();
           }, 1500);
      }
    } catch (error) {
      setError(
        error.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-white/50 bg-white p-7 shadow-2xl animate-in fade-in zoom-in duration-300 sm:p-9"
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

        {/* Logo */}
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#176B50]">
            FlatMate<span className="text-[#E9B95B]">.</span>
          </h2>

          <p className="mt-1 text-[10px] font-semibold tracking-[3px] text-gray-400">
            SHARED LIVING, SIMPLIFIED
          </p>
        </div>

        {/* Icon */}
        <div className="mt-7 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DDF2E7] text-3xl">
            🔐
          </div>
        </div>

        {/* Heading */}
        <div className="mt-5 text-center">
          <h1 className="text-2xl font-extrabold text-gray-800">
            Reset Password
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Create a new password for your FlatMate account.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-7 space-y-5">

          {/* New Password */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              New Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 pr-16 text-sm text-gray-700 outline-none transition focus:border-[#176B50] focus:bg-white focus:ring-2 focus:ring-[#176B50]/10"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#176B50]"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Confirm New Password
            </label>

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 pr-16 text-sm text-gray-700 outline-none transition focus:border-[#176B50] focus:bg-white focus:ring-2 focus:ring-[#176B50]/10"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#176B50]"
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Password Tips */}
          <div className="rounded-xl bg-[#F0F8F3] p-4">
            <p className="text-xs font-bold text-[#176B50]">
              Password Requirements
            </p>

            <ul className="mt-2 space-y-1.5 text-xs text-gray-500">
              <li>✓ At least 8 characters</li>
              <li>✓ Uppercase and lowercase letters</li>
              <li>✓ Numbers and special characters</li>
            </ul>
          </div>

          {/* Error */}
          {error && (
            <p className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Success */}
          {success && (
            <p className="rounded-xl border border-green-100 bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#176B50] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#176B50]/20 transition hover:-translate-y-0.5 hover:bg-[#12563F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Resetting Password..." : "Reset Password →"}
          </button>
        </form>

        {/* Back to Login */}
        <div className="mt-6 border-t border-gray-100 pt-5 text-center">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-bold text-[#176B50] transition hover:underline"
          >
            ← Back to Login
          </button>

          <p className="mt-5 text-xs text-gray-400">
            © 2026 FlatMate. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
