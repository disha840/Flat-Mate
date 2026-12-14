

"use client";

import { useState } from "react";
import {
  FiX,
  FiLock,
  FiMail,
  FiArrowRight,
  FiArrowLeft,
  FiSend,
} from "react-icons/fi";

import api from "@/axios/api";
import VerifyOTP from "../components/verify-otp";

export default function ForgotPassword({ onClose, onBackToLogin }) {
  const [email, setEmail] = useState("");
  const [showVerifyOTP, setShowVerifyOTP] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Send OTP API
  const handleSendOTP = async () => {
    console.log("Send OTP button clicked");
    if (!email.trim()) {
      setError("Please enter your email address");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.post(
        "/user/forgot-password",
        { email },
        { withCredentials: true }
      );
      

      if (response.data.success) {
        setShowVerifyOTP(true);
      }
    } catch (error) {
      setError(
        error.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  // Open Verify OTP Modal
  if (showVerifyOTP) {
    return (
      <VerifyOTP
        email={email}
        onClose={onClose}
        onBackToLogin={onBackToLogin}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4 py-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-[#F6F8F6] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#DDF2E7] text-[#176B50] transition hover:bg-[#c9e8d8]"
        >
          <FiX size={22} />
        </button>

        {/* Logo */}
        <div className="mb-7 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#176B50]">
            FlatMate<span className="text-[#E9B95B]">.</span>
          </h1>

          <p className="mt-1 text-xs font-medium tracking-[3px] text-gray-400">
            SHARED LIVING, SIMPLIFIED
          </p>
        </div>

        {/* Lock Icon */}
        <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#DDF2E7]">
          <FiLock size={42} className="text-[#176B50]" />
        </div>

        {/* Heading */}
        <div className="mb-7 text-center">
          <h2 className="text-2xl font-bold text-gray-900">
            Forgot Password?
          </h2>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-gray-500">
            No worries! Enter your email address and we'll send you an OTP to verify your identity.
          </p>
        </div>

        {/* Email Input */}
        <div className="mb-5">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Email Address
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-[#cbded3] bg-white px-4 transition focus-within:border-[#176B50] focus-within:ring-2 focus-within:ring-[#176B50]/10">
            <FiMail size={20} className="shrink-0 text-[#176B50]" />

            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="Enter your email address"
              className="w-full bg-transparent py-3.5 text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />
          </div>

          {error && (
            <p className="mt-2 text-sm text-red-500">
              {error}
            </p>
          )}
        </div>

        {/* Send OTP Button */}
        <button
          type="button"
          onClick={handleSendOTP}
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#176B50] py-3.5 font-semibold text-white shadow-md transition hover:bg-[#12563f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiSend size={18} />

          {loading ? "Sending OTP..." : "Send OTP"}

          {!loading && <FiArrowRight size={19} />}
        </button>

        {/* Divider */}
        <div className="my-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-gray-200"></div>

          <span className="text-sm font-medium text-gray-400">
            OR
          </span>

          <div className="h-px flex-1 bg-gray-200"></div>
        </div>

        {/* Back to Login */}
        <button
          type="button"
          onClick={onBackToLogin}
          className="flex w-full items-center justify-center gap-3 text-sm font-semibold text-[#176B50] transition hover:text-[#104b37]"
        >
          <FiArrowLeft size={19} />
          Back to Login
        </button>

        {/* Footer */}
        <p className="mt-9 text-center text-xs text-gray-400">
          © 2026 FlatMate. All rights reserved.
        </p>
      </div>
    </div>
  );
}
