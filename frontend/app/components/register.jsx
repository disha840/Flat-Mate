

"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/authcontext";

export default function Register({ onClose, onSuccess }) {
  const router = useRouter();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Password validation
  const passwordRules = {
    minLength: formData.password.length >= 6,
    maxLength: formData.password.length <= 10,
    lowercase: /[a-z]/.test(formData.password),
    uppercase: /[A-Z]/.test(formData.password),
    special: /[^A-Za-z0-9]/.test(formData.password),
  };

  const passwordValid =
    passwordRules.minLength &&
    passwordRules.maxLength &&
    passwordRules.lowercase &&
    passwordRules.uppercase &&
    passwordRules.special;

  const completedRules = Object.values(passwordRules).filter(Boolean).length;

  const passwordStrength =
    !formData.password
      ? ""
      : passwordValid
      ? "Strong Password"
      : completedRules >= 3
      ? "Medium Password"
      : "Weak Password";

  // Confirm password validation
  const confirmPasswordMismatch =
    formData.confirmPassword.length > 0 &&
    !formData.password.startsWith(formData.confirmPassword);

  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "password" && value.length > 10) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError("Please fill all the fields.");
      return;
    }

    if (!passwordValid) {
      setError(
        "Password must contain uppercase, lowercase and special characters, with 6-10 characters."
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://localhost:4000/user/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      const registeredUser = data.data?.user;

      if (!registeredUser) {
        throw new Error("User data was not returned by the server.");
      }

      login(registeredUser);

      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      onClose?.();

      if (onSuccess) {
        onSuccess();
      } else {
        router.replace("/onboarding");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const ruleClass = (valid) =>
    valid ? "text-green-600" : "text-gray-400";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4 py-3 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl bg-[#F6F8F6] p-4 shadow-2xl sm:p-5"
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
          className="mb-3 block text-center text-2xl font-extrabold tracking-tight text-[#176B50]"
        >
          FlatMate<span className="text-[#E9B95B]">.</span>

          <p className="mt-1 text-[9px] font-semibold tracking-[3px] text-gray-400">
            SHARED LIVING, SIMPLIFIED
          </p>
        </Link>

        <div className="rounded-2xl border border-[#E8EEE9] bg-white p-4 sm:p-5">

          {/* Heading */}
          <div className="text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF2E7] text-xl">
              👋
            </div>

            <h1 className="mt-2 text-xl font-extrabold text-[#1F2937]">
              Create Your Account
            </h1>

            <p className="mt-1 text-xs text-gray-500">
              Start managing your household with FlatMate.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">

            {/* Full Name */}
            <div>
              <label className="mb-1 block text-sm font-semibold text-[#1F2937]">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                className="w-full rounded-xl border border-[#DDE5DF] px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-1 block text-sm font-semibold text-[#1F2937]">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
                className="w-full rounded-xl border border-[#DDE5DF] px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-1 block text-sm font-semibold text-[#1F2937]">
                Password
              </label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                autoComplete="new-password"
                maxLength={10}
                className="w-full rounded-xl border border-[#DDE5DF] px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
              />

              {/* Password Strength */}
              {formData.password && (
                <div className="mt-2">

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-500">
                      Password Strength
                    </span>

                    <span
                      className={`text-xs font-bold ${
                        passwordValid
                          ? "text-green-600"
                          : completedRules >= 3
                          ? "text-yellow-600"
                          : "text-red-500"
                      }`}
                    >
                      {passwordStrength}
                    </span>
                  </div>

                  {/* Strength Bar */}
                  <div className="mt-1 flex gap-1">
                    {[1, 2, 3, 4, 5].map((item) => (
                      <div
                        key={item}
                        className={`h-1.5 flex-1 rounded-full ${
                          item <= completedRules
                            ? passwordValid
                              ? "bg-green-500"
                              : completedRules >= 3
                              ? "bg-yellow-500"
                              : "bg-red-500"
                            : "bg-gray-200"
                        }`}
                      />
                    ))}
                  </div>

                  {/* Password Rules */}
                  <div className="mt-2 grid grid-cols-2 gap-1 text-[11px]">
                    <p className={ruleClass(passwordRules.minLength)}>
                      {passwordRules.minLength ? "✓" : "○"} Min 6 characters
                    </p>

                    <p className={ruleClass(passwordRules.maxLength)}>
                      {passwordRules.maxLength ? "✓" : "○"} Max 10 characters
                    </p>

                    <p className={ruleClass(passwordRules.lowercase)}>
                      {passwordRules.lowercase ? "✓" : "○"} One lowercase (a-z)
                    </p>

                    <p className={ruleClass(passwordRules.uppercase)}>
                      {passwordRules.uppercase ? "✓" : "○"} One uppercase (A-Z)
                    </p>

                    <p className={ruleClass(passwordRules.special)}>
                      {passwordRules.special ? "✓" : "○"} One special character
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-1 block text-sm font-semibold text-[#1F2937]">
                Confirm Password
              </label>

              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                autoComplete="new-password"
                maxLength={10}
                className={`w-full rounded-xl border px-4 py-2.5 text-sm text-gray-700 outline-none transition focus:ring-2 ${
                  confirmPasswordMismatch
                    ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                    : passwordsMatch
                    ? "border-green-400 focus:border-green-500 focus:ring-green-100"
                    : "border-[#DDE5DF] focus:border-[#176B50] focus:ring-[#176B50]/10"
                }`}
              />

              {/* Live Mismatch Warning */}
              {confirmPasswordMismatch && (
                <p className="mt-1 text-xs font-semibold text-red-500">
                  ✕ Password does not match.
                </p>
              )}

              {passwordsMatch && (
                <p className="mt-1 text-xs font-semibold text-green-600">
                  ✓ Passwords match!
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#176B50] py-2.5 text-sm font-bold text-white shadow-lg shadow-[#176B50]/20 transition hover:-translate-y-0.5 hover:bg-[#12563F] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? "Creating Account..." : "Create Account →"}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-4 border-t border-gray-100 pt-3 text-center">
            <p className="text-xs text-gray-500">
              Already have an account?{" "}
              <button
                type="button"
                onClick={onClose}
                className="font-bold text-[#176B50] hover:underline"
              >
                Login
              </button>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-2 text-center text-[10px] text-gray-400">
          © 2026 FlatMate. All rights reserved.
        </p>
      </div>
    </div>
  );
}
