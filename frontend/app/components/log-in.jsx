
"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../context/authcontext";
import { useState } from "react";
import api from "@/axios/api";
import ForgotPassword from "./forgot-password";
import { GoogleLogin } from "@react-oauth/google";

export default function Login({ onClose, onSuccess }) {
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

  const redirectAfterLogin = () => {
    onClose?.();

    if (onSuccess) {
      onSuccess();
    } else {
      router.replace("/households");
    }
  };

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

      login(response.data.user);
      

      setSuccess(response.data.message || "Login successful!");

      setTimeout(redirectAfterLogin, 800);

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

      login(response.data.user);

      setSuccess(response.data.message || "Google login successful!");

      setTimeout(redirectAfterLogin, 800);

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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4 py-3 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-3xl bg-[#F6F8F6] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#DDF2E7] text-base font-bold text-[#176B50] transition hover:bg-[#176B50] hover:text-white"
        >
          ✕
        </button>

        {/* Logo */}
        <Link
          href="/"
          className="mb-4 block text-center text-2xl font-extrabold tracking-tight text-[#176B50]"
        >
          FlatMate<span className="text-[#E9B95B]">.</span>

          <p className="mt-1 text-[9px] font-semibold tracking-[3px] text-gray-400">
            SHARED LIVING, SIMPLIFIED
          </p>
        </Link>

        {/* Login Card */}
        <div className="rounded-2xl border border-[#E8EEE9] bg-white p-5 shadow-xl shadow-[#176B50]/5">

          <div className="text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF2E7] text-xl text-[#176B50]">
              🏠
            </div>

            <h1 className="mt-3 text-xl font-extrabold text-[#1F2937]">
              Welcome Back!
            </h1>

            <p className="mt-1 text-xs text-gray-500">
              Login to manage your shared household.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-700">
              {success}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">

            {/* Email */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#1F2937]">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
                className="w-full rounded-xl border border-[#DDE5DF] px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-semibold text-[#1F2937]">
                  Password
                </label>

                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-xs font-semibold text-[#176B50] hover:underline"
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
                className="w-full rounded-xl border border-[#DDE5DF] px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
              />
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                className="h-4 w-4 accent-[#176B50]"
              />

              <label htmlFor="remember" className="text-xs text-gray-500">
                Remember me
              </label>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full rounded-xl bg-[#176B50] py-3 text-sm font-bold text-white shadow-lg shadow-[#176B50]/20 transition hover:-translate-y-0.5 hover:bg-[#12563F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login to Your Account →"}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200"></div>
            <span className="text-xs text-gray-400">OR CONTINUE WITH</span>
            <div className="h-px flex-1 bg-gray-200"></div>
          </div>

          {/* Google Login */}
          <div className="flex flex-col items-center gap-2">
            {googleLoading ? (
              <p className="text-sm text-gray-500">
                Signing in with Google...
              </p>
            ) : (
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                theme="outline"
                size="large"
                shape="rectangular"
                text="continue_with"
                width="300"
              />
            )}
          </div>
        </div>

        {/* Footer */}
        <p className="mt-3 text-center text-[10px] text-gray-400">
          © 2026 FlatMate. All rights reserved.
        </p>
      </div>
    </div>
  );
}
