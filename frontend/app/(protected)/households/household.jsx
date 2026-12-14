
"use client";

import { useHousehold } from "../../context/householdContext";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/axios/api";

export default function HouseholdsPage() {
  const router = useRouter();

  const {
    enterHousehold,
    currentHousehold,
    householdLoading,
  } = useHousehold();

  const [households, setHouseholds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enteringId, setEnteringId] = useState(null);

  // Get My Households API
  const getMyHouseholds = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/households/my-households");

      if (response.data.success) {
        setHouseholds(response.data.households || []);
      } else {
        setError(response.data.message || "Failed to fetch households");
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to fetch households"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getMyHouseholds();
  }, []);

  // Enter Selected Household
  const handleSelectHousehold = async (householdId) => {
    try {
      setEnteringId(householdId);

      const result = await enterHousehold(householdId);

      if (result.success) {
        router.push("/dashboard");
      } else {
        alert(result.message || "Unable to enter household");
      }
    } catch (error) {
      console.log("Enter household error:", error);
      alert("Unable to enter household");
    } finally {
      setEnteringId(null);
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

      <main className="max-w-6xl mx-auto px-5 py-12 md:py-16">

        {/* Heading */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5 mb-10">
          <div>
            <span className="inline-block bg-[#DDF2E7] text-[#176B50] px-4 py-2 rounded-full text-xs font-semibold mb-4">
              YOUR SPACES
            </span>

            <h1 className="text-3xl md:text-4xl font-bold">
              Choose Your Household
            </h1>

            <p className="text-gray-500 mt-3">
              Select a household to manage your shared living space.
            </p>
          </div>

          <button
            onClick={() => router.push("/onboarding")}
            className="bg-[#176B50] hover:bg-[#12573F] text-white px-6 py-3 rounded-xl font-semibold transition"
          >
            + Add a Household
          </button>
        </div>

        {/* Current Household Message */}
        {!householdLoading && currentHousehold && (
          <div className="mb-8 rounded-xl border border-[#B7DCCB] bg-[#DDF2E7] p-5">
            <p className="font-semibold text-[#176B50]">
              You are currently inside: {currentHousehold.name}
            </p>

            <p className="text-sm text-[#176B50] mt-1">
              To enter another household, please exit your current
              household first using the Exit Household button.
            </p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="py-24 text-center">
            <div className="w-10 h-10 border-4 border-[#DDF2E7] border-t-[#176B50] rounded-full animate-spin mx-auto"></div>

            <p className="text-gray-500 mt-4">
              Loading your households...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-center">
            <p className="text-red-600">{error}</p>

            <button
              onClick={getMyHouseholds}
              className="mt-3 text-[#176B50] font-semibold hover:underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Household Cards */}
        {!loading && !error && households.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                Your Households
              </h2>

              <span className="text-sm text-gray-500">
                {households.length}{" "}
                {households.length === 1
                  ? "Household"
                  : "Households"}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {households.map((household) => {

                const isCurrentHousehold =
                  currentHousehold?._id?.toString() ===
                  household._id.toString();

                const isBlocked =
                  currentHousehold &&
                  !isCurrentHousehold;

                return (
                  <div
                    key={household._id}
                    className={`bg-white border rounded-2xl p-6 transition-all ${
                      isCurrentHousehold
                        ? "border-[#176B50] shadow-md"
                        : "border-[#E3EBE5] hover:border-[#176B50] hover:shadow-lg hover:shadow-[#176B50]/10"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-[#DDF2E7] text-[#176B50] flex items-center justify-center text-3xl">
                        🏠
                      </div>

                      <span
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                          household.role === "admin"
                            ? "bg-[#DDF2E7] text-[#176B50]"
                            : "bg-[#FBF2DD] text-[#A77B22]"
                        }`}
                      >
                        {household.role === "admin"
                          ? "ADMIN"
                          : "MEMBER"}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold mb-2">
                      {household.name}
                    </h3>

                    <p className="text-sm text-gray-500 min-h-10">
                      {household.address || "No address added"}
                    </p>

                    <div className="border-t border-gray-100 mt-5 pt-4 mb-5">
                      <p className="text-sm text-gray-500">
                        Currency:{" "}
                        <span className="font-semibold text-gray-700">
                          {household.currency || "INR"}
                        </span>
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        handleSelectHousehold(household._id)
                      }
                      disabled={
                        enteringId !== null ||
                        householdLoading ||
                        isBlocked ||
                        isCurrentHousehold
                      }
                      className={`w-full py-3 rounded-xl font-semibold transition ${
                        isCurrentHousehold
                          ? "bg-[#DDF2E7] text-[#176B50] cursor-default"
                          : isBlocked
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-[#176B50] hover:bg-[#12573F] text-white disabled:opacity-60 disabled:cursor-not-allowed"
                      }`}
                    >
                      {enteringId === household._id
                        ? "Entering..."
                        : isCurrentHousehold
                        ? "✓ Current Household"
                        : "Enter Household →"}
                    </button>

                    {/* Blocked Message */}
                    {isBlocked && (
                      <p className="text-xs text-red-500 mt-3 text-center">
                        Exit your current household first.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Empty State */}
        {!loading && !error && households.length === 0 && (
          <div className="bg-white border border-dashed border-[#B7DCCB] rounded-2xl px-6 py-16 text-center">
            <div className="text-5xl mb-5">🏡</div>

            <h2 className="text-2xl font-bold">
              No Households Yet
            </h2>

            <p className="text-gray-500 mt-3 max-w-md mx-auto leading-6">
              You haven't created or joined any household yet.
              Create your own household or join an existing one to get started.
            </p>

            <button
              onClick={() => router.push("/onboarding")}
              className="mt-7 bg-[#176B50] hover:bg-[#12573F] text-white px-7 py-3 rounded-xl font-semibold transition"
            >
              Create or Join Household →
            </button>
          </div>
        )}

      </main>
    </div>
  );
}
