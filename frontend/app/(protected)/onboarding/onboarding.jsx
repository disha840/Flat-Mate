"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/axios/api";

export default function OnboardingPage() {
  const router = useRouter();

  const [selectedOption, setSelectedOption] = useState("");

  const [householdName, setHouseholdName] = useState("");
  const [address, setAddress] = useState("");
  const [houseCode, setHouseCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Create Household API
  const handleCreateHousehold = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const response = await api.post("/households/create", {
        name: householdName,
        address,
      });

      if (response.data.success) {
        setSuccess(response.data.message);

        router.push("/dashboard");

        
      }

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to create household"
      );
    } finally {
      setLoading(false);
    }
  };

  // Join Household API
  const handleJoinHousehold = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const response = await api.post("/households/join", {
        houseCode,
      });

      if (response.data.success) {
        setSuccess(response.data.message);

        router.push("/dashboard");
      }

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to join household"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] text-[#1E3028]">

      {/* Navbar */}
      <nav className="h-[76px] px-6 md:px-12 flex items-center justify-between border-b border-[#E5ECE7] bg-white">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-[#176B50] text-white flex items-center justify-center text-xl font-bold">
            F
          </div>
          <span className="text-2xl font-bold text-[#176B50]">
            FlatMate
          </span>
        </Link>

        <p className="text-sm text-gray-500 hidden sm:block">
          Your home, better together.
        </p>
      </nav>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-5 py-12 md:py-20">

        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 bg-[#DDF2E7] text-[#176B50] px-4 py-2 rounded-full text-xs font-semibold mb-5">
            <span className="w-2 h-2 rounded-full bg-[#176B50]"></span>
            LET'S GET STARTED
          </span>

          <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight">
            Where would you like
            <span className="text-[#176B50]"> to belong?</span>
          </h1>

          <p className="text-gray-500 mt-5 text-sm md:text-base leading-7">
            Start your shared living journey. Create a new household
            or join one that already exists.
          </p>
        </div>

        {/* Options */}
        {!selectedOption && (
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">

            {/* Create Household */}
            <div
              onClick={() => {
                setSelectedOption("create");
                setError("");
              }}
              className="group cursor-pointer bg-white border border-[#E3EBE5] rounded-2xl p-7 md:p-9 hover:border-[#176B50] hover:shadow-xl hover:shadow-[#176B50]/10 transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#DDF2E7] text-[#176B50] flex items-center justify-center mb-7">
                <span className="text-3xl">⌂</span>
              </div>

              <span className="text-xs font-semibold text-[#176B50] bg-[#DDF2E7] px-3 py-1.5 rounded-full">
                BECOME AN ADMIN
              </span>

              <h2 className="text-2xl font-bold mt-5 mb-3">
                Create a Household
              </h2>

              <p className="text-gray-500 text-sm leading-6 mb-8">
                Starting a new shared home? Set up your household,
                manage expenses and invite your roommates.
              </p>

              <div className="flex items-center justify-between border-t border-gray-100 pt-5">
                <span className="text-sm font-semibold text-[#176B50]">
                  Create your home
                </span>
                <span className="w-9 h-9 rounded-full bg-[#176B50] text-white flex items-center justify-center">
                  →
                </span>
              </div>
            </div>

            {/* Join Household */}
            <div
              onClick={() => {
                setSelectedOption("join");
                setError("");
              }}
              className="group cursor-pointer bg-white border border-[#E3EBE5] rounded-2xl p-7 md:p-9 hover:border-[#E9B95B] hover:shadow-xl hover:shadow-[#E9B95B]/10 transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#FBF2DD] text-[#A77B22] flex items-center justify-center mb-7">
                <span className="text-3xl">♧</span>
              </div>

              <span className="text-xs font-semibold text-[#A77B22] bg-[#FBF2DD] px-3 py-1.5 rounded-full">
                BECOME A MEMBER
              </span>

              <h2 className="text-2xl font-bold mt-5 mb-3">
                Join a Household
              </h2>

              <p className="text-gray-500 text-sm leading-6 mb-8">
                Already have a place to stay? Enter your household
                invitation code and connect with your roommates.
              </p>

              <div className="flex items-center justify-between border-t border-gray-100 pt-5">
                <span className="text-sm font-semibold text-[#A77B22]">
                  Join your home
                </span>
                <span className="w-9 h-9 rounded-full bg-[#E9B95B] text-white flex items-center justify-center">
                  →
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Create Household Form */}
        {selectedOption === "create" && (
          <div className="max-w-xl mx-auto bg-white border border-[#E3EBE5] rounded-2xl p-6 md:p-9 shadow-sm">

            <button
              onClick={() => {
                setSelectedOption("");
                setError("");
              }}
              className="text-sm text-gray-500 hover:text-[#176B50] mb-7"
            >
              ← Back to options
            </button>

            <div className="w-12 h-12 rounded-xl bg-[#DDF2E7] text-[#176B50] flex items-center justify-center text-2xl mb-5">
              ⌂
            </div>

            <h2 className="text-2xl font-bold">
              Create your household
            </h2>

            <p className="text-sm text-gray-500 mt-2 mb-8">
              Give your shared home a name and tell us where it's located.
            </p>

            <form onSubmit={handleCreateHousehold} className="space-y-5">

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Household Name
                </label>

                <input
                  type="text"
                  value={householdName}
                  onChange={(e) => setHouseholdName(e.target.value)}
                  placeholder="e.g. Sunshine Apartments"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Household Address
                </label>

                <textarea
                  rows="3"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your complete household address"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10 resize-none transition"
                />
              </div>

              <div className="bg-[#F0F8F3] rounded-xl p-4 flex gap-3">
                <span className="text-xl">💡</span>
                <p className="text-xs text-[#527363] leading-5">
                  You'll become the household admin. You can invite
                  roommates and manage your household settings.
                </p>
              </div>

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#176B50] hover:bg-[#12573F] disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition"
              >
                {loading ? "Creating..." : "Create Household →"}
              </button>

            </form>
          </div>
        )}

        {/* Join Household Form */}
        {selectedOption === "join" && (
          <div className="max-w-xl mx-auto bg-white border border-[#E3EBE5] rounded-2xl p-6 md:p-9 shadow-sm">

            <button
              onClick={() => {
                setSelectedOption("");
                setError("");
              }}
              className="text-sm text-gray-500 hover:text-[#176B50] mb-7"
            >
              ← Back to options
            </button>

            <div className="w-12 h-12 rounded-xl bg-[#FBF2DD] text-[#A77B22] flex items-center justify-center text-2xl mb-5">
              ♧
            </div>

            <h2 className="text-2xl font-bold">
              Join your household
            </h2>

            <p className="text-sm text-gray-500 mt-2 mb-8">
              Have an invitation code? Enter it below to find your household.
            </p>

            <form onSubmit={handleJoinHousehold} className="space-y-5">

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Household Invitation Code
                </label>

                <input
                  type="text"
                  value={houseCode}
                  onChange={(e) =>
                    setHouseCode(e.target.value.toUpperCase())
                  }
                  placeholder="e.g. FLAT-ABC123"
                  maxLength={11}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10 transition uppercase tracking-wider font-semibold"
                />

                <p className="text-xs text-gray-400 mt-2">
                  Ask your household admin for the invitation code.
                </p>
              </div>

              <div className="bg-[#FBF7EB] rounded-xl p-4 flex gap-3">
                <span className="text-xl">🔑</span>
                <p className="text-xs text-[#89713D] leading-5">
                  Once your code is verified, you'll be able to join
                  your household and connect with its members.
                </p>
              </div>

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#176B50] hover:bg-[#12573F] disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition"
              >
                {loading ? "Joining..." : "Join Household →"}
              </button>

            </form>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-14">
          <p className="text-sm text-gray-400">
            Need help getting started?
            <Link href="/help" className="text-[#176B50] font-semibold ml-1 hover:underline">
              Contact Support
            </Link>
          </p>
        </div>

      </main>
    </div>
  );
}
