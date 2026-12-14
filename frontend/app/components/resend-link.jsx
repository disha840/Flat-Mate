"use client";

import Link from "next/link";
import {
  FiMail,
  FiArrowLeft,
  FiRefreshCw,
  FiCheckCircle,
} from "react-icons/fi";

export default function ResetLink({
  email = "your email address",
  onBackToLogin,
  onClose,
}) {
  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 px-4 py-2 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-[#F6F8F6] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#DDF2E7] text-lg font-bold text-[#176B50] transition hover:bg-[#176B50] hover:text-white"
        >
          ✕
        </button>

        {/* Logo */}
        <Link
          href="/"
          className="mb-5 block text-center text-2xl font-extrabold tracking-tight text-[#176B50]"
        >
          FlatMate<span className="text-[#E9B95B]">.</span>
          <p className="mt-1 text-[9px] font-semibold tracking-[3px] text-gray-400">
            SHARED LIVING, SIMPLIFIED
          </p>
        </Link>

        {/* Email Icon */}
        <div className="relative mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#DDF2E7]">
          <FiMail size={36} className="text-[#176B50]" />

          <div className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full border-4 border-[#F6F8F6] bg-[#176B50] text-white">
            <FiCheckCircle size={16} />
          </div>
        </div>

        {/* Heading */}
        <div className="text-center">
          <h1 className="text-xl font-extrabold text-[#1F2937]">
            Check Your Email!
          </h1>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-5 text-gray-500">
            We've sent a password reset link to your email address.
            Please check your inbox and follow the instructions.
          </p>

          {/* Email Display */}
          <div className="mt-4 rounded-xl border border-[#DDE5DF] bg-white px-4 py-2.5">
            <p className="text-sm font-semibold text-[#176B50]">
              {email}
            </p>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-4 rounded-xl bg-[#DDF2E7]/60 p-3">
          <p className="text-sm font-bold text-[#176B50]">
            Didn't receive the email?
          </p>

          <ul className="mt-1.5 space-y-1 text-xs leading-5 text-gray-600">
            <li>• Check your spam or junk folder.</li>
            <li>• Make sure your email address is correct.</li>
            <li>• Wait a few minutes and check again.</li>
          </ul>
        </div>

        {/* Resend Button */}
        <button
          type="button"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#176B50] py-3 text-sm font-bold text-white shadow-lg shadow-[#176B50]/20 transition hover:bg-[#12563F]"
        >
          <FiRefreshCw size={16} />
          Resend Reset Link
        </button>

        {/* Back to Login */}
        <button
          type="button"
          onClick={onBackToLogin}
          className="mt-4 flex w-full items-center justify-center gap-2 text-sm font-semibold text-[#176B50] transition hover:text-[#12563F]"
        >
          <FiArrowLeft size={17} />
          Back to Login
        </button>

        {/* Footer */}
        <p className="mt-5 text-center text-[10px] text-gray-400">
          © 2026 FlatMate. All rights reserved.
        </p>
      </div>
    </div>
  );
}