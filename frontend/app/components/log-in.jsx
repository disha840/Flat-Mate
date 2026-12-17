
"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../context/authcontext";
import { useState } from "react";
import api from "@/axios/api";
import ForgotPassword from "./forgot-password";
import { GoogleLogin } from "@react-oauth/google";

export default function Login({ onClose, onSuccess, onRegisterClick }) {
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const { login } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Redirect based on user role
  const redirectAfterLogin = (user) => {
    onClose?.();

    if (user?.platformRole === "superadmin") {
      router.replace("/admin/dashboard");
      return;
    }

    if (onSuccess) {
      onSuccess();
    } else {
      router.replace("/households");
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Normal Email Password Login
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/user/login", {
        email: formData.email.trim(),
        password: formData.password,
      });

      const user = response.data.user;

      login(user);

      setSuccess(response.data.message || "Login successful!");

      setTimeout(() => {
        redirectAfterLogin(user);
      }, 800);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Google Login
  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    setSuccess("");

    try {
      setGoogleLoading(true);

      const response = await api.post("/user/google-login", {
        credential: credentialResponse.credential,
      });

      const user = response.data.user;

      // Save authenticated user with actual database role
      login(user);

      setSuccess(response.data.message || "Google login successful!");

      setTimeout(() => {
        redirectAfterLogin(user);
      }, 800);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Google login failed. Please try again."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError("Google login failed. Please try again.");
  };

  // Forgot Password popup
  if (showForgotPassword) {
    return (
      <ForgotPassword
        onClose={onClose}
        onBackToLogin={() => setShowForgotPassword(false)}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-3 py-2 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[340px] rounded-2xl bg-[#F6F8F6] p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#DDF2E7] text-sm font-bold text-[#176B50] transition hover:bg-[#176B50] hover:text-white"
        >
          ✕
        </button>

        {/* Logo */}
        <Link
          href="/"
          className="mb-3 block text-center text-xl font-extrabold tracking-tight text-[#176B50]"
        >
          FlatMate<span className="text-[#E9B95B]">.</span>

          <p className="mt-0.5 text-[8px] font-semibold tracking-[2.5px] text-gray-400">
            SHARED LIVING, SIMPLIFIED
          </p>
        </Link>

        {/* Login Card */}
        <div className="rounded-xl border border-[#E8EEE9] bg-white p-4 shadow-lg shadow-[#176B50]/5">
          {/* Heading */}
          <div className="text-center">
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-[#DDF2E7] text-lg text-[#176B50]">
              🏠
            </div>

            <h1 className="mt-2 text-lg font-extrabold text-[#1F2937]">
              Welcome Back!
            </h1>

            <p className="mt-0.5 text-[11px] text-gray-500">
              Login to manage your shared household.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-600">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mt-3 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-[11px] text-green-700">
              {success}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            {/* Email */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#1F2937]">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
                className="w-full rounded-lg border border-[#DDE5DF] px-3 py-2.5 text-xs text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-[#1F2937]">
                  Password
                </label>

                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-[10px] font-semibold text-[#176B50] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full rounded-lg border border-[#DDE5DF] px-3 py-2.5 text-xs text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
              />
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                className="h-3.5 w-3.5 accent-[#176B50]"
              />

              <label
                htmlFor="remember"
                className="text-[11px] text-gray-500"
              >
                Remember me
              </label>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full rounded-lg bg-[#176B50] py-2.5 text-xs font-bold text-white shadow-md shadow-[#176B50]/20 transition hover:bg-[#12563F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login to Your Account →"}
            </button>
          </form>

          {/* Divider */}
          <div className="my-3 flex items-center gap-2">
            <div className="h-px flex-1 bg-gray-200" />

            <span className="text-[10px] text-gray-400">
              OR CONTINUE WITH
            </span>

            <div className="h-px flex-1 bg-gray-200" />
          </div>

          {/* Google Login */}
          <div className="flex flex-col items-center gap-2">
            {googleLoading ? (
              <p className="text-xs text-gray-500">
                Signing in with Google...
              </p>
            ) : (
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                theme="outline"
                size="medium"
                shape="rectangular"
                text="continue_with"
                width="280"
              />
            )}
          </div>

          {/* Sign Up Link */}
          <div className="mt-3 border-t border-gray-100 pt-3 text-center">
            <p className="text-[11px] text-gray-500">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={onRegisterClick}
                className="font-bold text-[#176B50] hover:underline"
              >
                Sign up
              </button>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-2 text-center text-[9px] text-gray-400">
          © 2026 FlatMate. All rights reserved.
        </p>
      </div>
    </div>
  );
}
