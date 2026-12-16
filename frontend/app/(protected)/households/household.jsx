
"use client";

import { useHousehold } from "../../context/householdContext";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/axios/api";

import {
  House,
  Plus,
  MapPin,
  ArrowRight,
  Check,
  LoaderCircle,
  RefreshCw,
  Users,
  ShieldCheck,
  Sparkles,
  Home,
  Wallet,
  Building2,
  Trash2,
} from "lucide-react";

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
  const [deletingId, setDeletingId] = useState(null);

  // GET MY HOUSEHOLDS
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

  // ENTER SELECTED HOUSEHOLD
  const handleSelectHousehold = async (householdId) => {
    try {
      setEnteringId(householdId);

      const result = await enterHousehold(householdId);

      if (result.success) {
        localStorage.setItem("householdId", householdId);
        console.log(result)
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

  // DELETE HOUSEHOLD - ADMIN ONLY
  const handleDeleteHousehold = async (household) => {
    try {
      // Only admin can delete
      if (household.role !== "admin") {
        return;
      }

      // API gets household ID from lastActiveHousehold
      const isCurrentHousehold =
        activeHouseholdId === household._id.toString();

      if (!isCurrentHousehold) {
        alert("Please enter this household before deleting it.");
        return;
      }

      // Confirmation
      const confirmed = window.confirm(
        `Are you sure you want to permanently delete "${household.name}"?\n\nAll members, expenses, chores, settlements and related data will be deleted.\n\nThis action cannot be undone.`
      );

      if (!confirmed) return;

      setDeletingId(household._id);

      const response = await api.delete(
        "/households/delete-household"
      );

      if (response.data.success) {
        localStorage.removeItem("householdId");

        alert("Household deleted successfully!");

        // Refresh page and household data
        window.location.reload();
      }
    } catch (error) {
      console.error("Delete Household Error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to delete household"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const activeHouseholdId =
    currentHousehold?._id?.toString();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F1F0E9] text-[#20382F]">

      {/* BACKGROUND DECORATION */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-[#D7E2D7]/70 blur-3xl" />

      <div className="pointer-events-none absolute -left-40 top-[550px] h-[400px] w-[400px] rounded-full bg-[#E8D4CA]/35 blur-3xl" />

      <main className="relative z-10 mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16 lg:px-10">

        {/* PAGE HEADING */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">

          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C9D6CA] bg-[#E3EAE1] px-4 py-2 text-[11px] font-bold tracking-[1.5px] text-[#355B48]">
              <Sparkles size={13} />
              YOUR SPACES
            </div>

            <h1 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight text-[#20382F] sm:text-4xl md:text-[46px]">
              Every home has a story.
              <span className="block text-[#B77D65]">
                Choose yours.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#68776C] sm:text-base">
              Manage your shared living spaces, stay connected
              with your flatmates, and make everyday living easier.
            </p>
          </div>

          <button
            onClick={() => router.push("/onboarding")}
            className="group flex w-fit items-center gap-2.5 rounded-xl bg-[#20382F] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#20382F]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#315744] hover:shadow-xl"
          >
            <Plus size={18} />
            Add a Household
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>
        </div>

        {/* CURRENT HOUSEHOLD */}
        {!householdLoading && currentHousehold && (
          <div className="mb-9 flex flex-col gap-4 rounded-2xl border border-[#C6D5C8] bg-[#E3EAE1] p-5 sm:flex-row sm:items-center">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#20382F] text-white shadow-sm">
              <House size={22} />
            </div>

            <div className="flex-1">
              <p className="text-sm font-bold text-[#20382F]">
                Currently active household
              </p>

              <p className="mt-1 text-sm text-[#617267]">
                You are currently inside{" "}
                <span className="font-bold text-[#20382F]">
                  {currentHousehold.name}
                </span>
                . Exit your current household before switching to another one.
              </p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold text-[#315744]">
              <Check size={14} />
              Active
            </div>
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="rounded-3xl border border-[#DCE3DA] bg-white py-24 text-center shadow-sm">
            <LoaderCircle
              size={36}
              className="mx-auto animate-spin text-[#315744]"
            />

            <p className="mt-5 text-sm font-medium text-[#68776C]">
              Preparing your spaces...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="font-semibold text-red-700">
              {error}
            </p>

            <button
              onClick={getMyHouseholds}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#20382F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#315744]"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {/* HOUSEHOLD CARDS */}
        {!loading && !error && households.length > 0 && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#20382F]">
                  Your Households
                </h2>

                <p className="mt-1 text-xs text-[#78877B]">
                  All the spaces you're connected to.
                </p>
              </div>

              <div className="rounded-full border border-[#DCE3DA] bg-white px-4 py-2 text-xs font-semibold text-[#53675A]">
                {households.length}{" "}
                {households.length === 1 ? "Space" : "Spaces"}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {households.map((household) => {
                const isCurrentHousehold =
                  activeHouseholdId === household._id.toString();

                const isBlocked =
                  currentHousehold && !isCurrentHousehold;

                const isEntering =
                  enteringId === household._id;

                const isDeleting =
                  deletingId === household._id;

                const isAdmin =
                  household.role === "admin";

                return (
                  <div
                    key={household._id}
                    className={`group relative overflow-hidden rounded-3xl border bg-white p-6 transition-all duration-300 ${
                      isCurrentHousehold
                        ? "border-[#315744] shadow-lg shadow-[#20382F]/10"
                        : "border-[#DCE3DA] shadow-sm hover:-translate-y-1 hover:border-[#91A996] hover:shadow-xl hover:shadow-[#20382F]/10"
                    }`}
                  >

                    {/* CARD DECORATION */}
                    <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#E3EAE1] transition-transform duration-500 group-hover:scale-125" />

                    <div className="relative">

                      {/* CARD TOP */}
                      <div className="mb-7 flex items-center justify-between">

                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#20382F] text-white shadow-md shadow-[#20382F]/15 transition duration-300 group-hover:rotate-[-5deg]">
                          <Building2 size={25} strokeWidth={1.7} />
                        </div>

                        <span
                          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold tracking-wider ${
                            isAdmin
                              ? "bg-[#E3EAE1] text-[#315744]"
                              : "bg-[#F3E5DC] text-[#A76D55]"
                          }`}
                        >
                          {isAdmin ? (
                            <ShieldCheck size={13} />
                          ) : (
                            <Users size={13} />
                          )}

                          {isAdmin ? "ADMIN" : "MEMBER"}
                        </span>
                      </div>

                      {/* NAME */}
                      <h3 className="truncate text-xl font-bold text-[#20382F]">
                        {household.name}
                      </h3>

                      {/* ADDRESS */}
                      <div className="mt-3 flex min-h-[42px] items-start gap-2 text-sm text-[#78877B]">
                        <MapPin
                          size={16}
                          className="mt-0.5 shrink-0 text-[#C88768]"
                        />

                        <p className="line-clamp-2">
                          {household.address || "No address added"}
                        </p>
                      </div>

                      {/* DETAILS */}
                      <div className="my-6 flex items-center justify-between border-y border-[#E9EDE7] py-4">

                        <div className="flex items-center gap-2 text-xs text-[#78877B]">
                          <Wallet size={16} className="text-[#B77D65]" />
                          Currency
                        </div>

                        <span className="rounded-lg bg-[#E3EAE1] px-3 py-1.5 text-xs font-bold text-[#315744]">
                          {household.currency || "INR"}
                        </span>
                      </div>

                      {/* ENTER BUTTON */}
                      <button
                        onClick={() =>
                          handleSelectHousehold(household._id)
                        }
                        disabled={
                          enteringId !== null ||
                          deletingId !== null ||
                          householdLoading ||
                          isBlocked ||
                          isCurrentHousehold
                        }
                        className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold transition-all duration-300 ${
                          isCurrentHousehold
                            ? "cursor-default border border-[#C9D8CB] bg-[#E3EAE1] text-[#315744]"
                            : isBlocked
                            ? "cursor-not-allowed bg-[#ECEEEA] text-[#A2AAA2]"
                            : "bg-[#20382F] text-white shadow-md shadow-[#20382F]/15 hover:-translate-y-0.5 hover:bg-[#315744] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                        }`}
                      >
                        {isEntering ? (
                          <>
                            <LoaderCircle
                              size={17}
                              className="animate-spin"
                            />
                            Entering...
                          </>
                        ) : isCurrentHousehold ? (
                          <>
                            <Check size={17} />
                            Current Household
                          </>
                        ) : isBlocked ? (
                          "Exit Current Household First"
                        ) : (
                          <>
                            Enter Household
                            <ArrowRight
                              size={17}
                              className="transition-transform group-hover:translate-x-1"
                            />
                          </>
                        )}
                      </button>

                      {/* DELETE HOUSEHOLD - ADMIN ONLY */}
                      {isAdmin && (
                        <button
                          onClick={() =>
                            handleDeleteHousehold(household)
                          }
                          disabled={
                            deletingId !== null ||
                            enteringId !== null ||
                            !isCurrentHousehold ||
                            householdLoading
                          }
                          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-3.5 text-sm font-semibold text-red-600 transition-all duration-300 hover:border-red-300 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isDeleting ? (
                            <>
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                              Deleting...
                            </>
                          ) : (
                            <>
                              <Trash2 size={17} />
                              Delete Household
                            </>
                          )}
                        </button>
                      )}

                      {/* BLOCKED MESSAGE */}
                      {isBlocked && (
                        <p className="mt-3 text-center text-[11px] text-[#B77D65]">
                          Exit your current household before switching.
                        </p>
                      )}

                      {isAdmin && !isCurrentHousehold && (
                        <p className="mt-3 text-center text-[11px] text-[#78877B]">
                          Enter this household to delete it.
                        </p>
                      )}

                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && households.length === 0 && (
          <div className="overflow-hidden rounded-3xl border border-dashed border-[#AFC3B1] bg-white px-6 py-20 text-center shadow-sm">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[28px] bg-[#20382F] text-white shadow-lg shadow-[#20382F]/15">
              <Home size={38} strokeWidth={1.5} />
            </div>

            <div className="mx-auto mt-7 max-w-lg">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#F3E5DC] px-3 py-1.5 text-[10px] font-bold tracking-widest text-[#A76D55]">
                <Sparkles size={12} />
                A FRESH START
              </div>

              <h2 className="text-2xl font-bold text-[#20382F] sm:text-3xl">
                Your space is waiting.
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#78877B]">
                You haven't created or joined any household yet.
                Create your own space or join an existing one and
                start making shared living simpler.
              </p>

              <button
                onClick={() => router.push("/onboarding")}
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#20382F] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#20382F]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#315744]"
              >
                <Plus size={18} />
                Create or Join Household
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* FOOTER NOTE */}
        {!loading && !error && households.length > 0 && (
          <div className="mt-10 flex items-center justify-center gap-2 text-center text-xs text-[#78877B]">
            <House size={14} className="text-[#C88768]" />
            <span>Good homes are built together.</span>
          </div>
        )}

      </main>
    </div>
  );
}
