

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/axios/api";
import { useAuth } from "../../context/authcontext";
import { useHousehold } from "../../context/householdContext";

import {
  Wallet,
  Receipt,
  ClipboardList,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  Sparkles,
  Home,
  CalendarDays,
  CheckCircle2,
  Clock3,
  AlertCircle,
  CreditCard,
  TrendingUp,
  HandCoins,
  ChevronRight,
} from "lucide-react";

const formatCurrency = (amount = 0, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format((Number(amount) || 0) / 100);
};

const getArray = (response, keys = []) => {
  if (Array.isArray(response)) return response;

  for (const key of keys) {
    if (Array.isArray(response?.[key])) {
      return response[key];
    }
  }

  return [];
};

const getUserName = (user) => {
  if (!user) return "Unknown";
  if (typeof user === "string") return user;
  return user.name || user.fullName || "Unknown";
};

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value._id?.toString() || value.id?.toString() || "";
};

const getDate = (date) => {
  if (!date) return null;

  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const formatDate = (date) => {
  const parsedDate = getDate(date);

  if (!parsedDate) return "No date";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};

const StatCard = ({ title, value, subtitle, icon: Icon, theme }) => {
  const themes = {
    orange: {
      icon: "bg-[#FCE8DD] text-[#B96843]",
      border: "hover:border-[#E9B99F]",
    },
    lavender: {
      icon: "bg-[#EAE7F5] text-[#71649D]",
      border: "hover:border-[#C8BFE5]",
    },
    sage: {
      icon: "bg-[#E4ECE5] text-[#426B50]",
      border: "hover:border-[#B8CDBB]",
    },
    yellow: {
      icon: "bg-[#F8EED8] text-[#A77A29]",
      border: "hover:border-[#E9D5A5]",
    },
  };

  const selectedTheme = themes[theme];

  return (
    <div
      className={`rounded-2xl border border-[#EAE9E2] bg-white p-5 shadow-[0_3px_15px_rgba(24,42,35,0.03)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${selectedTheme.border}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#788078]">
            {title}
          </p>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#25342C]">
            {value}
          </h2>

          <p className="mt-2 text-xs text-[#92978F]">
            {subtitle}
          </p>
        </div>

        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${selectedTheme.icon}`}>
          <Icon size={21} strokeWidth={2} />
        </div>
      </div>
    </div>
  );
};

const SectionHeader = ({ title, subtitle, href }) => (
  <div className="mb-5 flex items-center justify-between gap-3">
    <div>
      <h2 className="text-lg font-bold text-[#25342C]">
        {title}
      </h2>
      <p className="mt-1 text-xs text-[#969A92]">
        {subtitle}
      </p>
    </div>

    <Link
      href={href}
      className="flex shrink-0 items-center gap-1 text-xs font-bold text-[#B96843] transition hover:text-[#914B31]"
    >
      View all
      <ChevronRight size={15} />
    </Link>
  </div>
);

export default function Dashboard() {
  const { user, authLoading } = useAuth();
  const { currentHousehold, householdLoading } = useHousehold();

  const [expenses, setExpenses] = useState([]);
  const [balance, setBalance] = useState(null);
  const [chores, setChores] = useState([]);
  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currency = currentHousehold?.currency || "INR";

  useEffect(() => {
    if (authLoading || householdLoading) return;

    if (!user || !currentHousehold) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchDashboardData = async () => {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        api.get("/expense/get-expenses"),
        api.get("/balance/get-balance"),
        api.get("/chores/all-chores"),
        api.get("/households/members"),
      ]);

      if (!isMounted) return;

      const [expenseResult, balanceResult, choreResult, memberResult] =
        results;

      if (expenseResult.status === "fulfilled") {
        setExpenses(
          getArray(expenseResult.value.data, [
            "expenses",
            "allExpenses",
            "data",
          ])
        );
      } else {
        console.error("Expenses API error:", expenseResult.reason);
      }

      if (balanceResult.status === "fulfilled") {
        setBalance(balanceResult.value.data);
      } else {
        console.error("Balance API error:", balanceResult.reason);
      }

      if (choreResult.status === "fulfilled") {
        setChores(
          getArray(choreResult.value.data, [
            "chores",
            "allChores",
            "data",
          ])
        );
      } else {
        console.error("Chores API error:", choreResult.reason);
      }

      if (memberResult.status === "fulfilled") {
        setMembers(
          getArray(memberResult.value.data, ["members", "data"])
        );
      } else {
        console.error("Members API error:", memberResult.reason);
      }

      if (results.every((result) => result.status === "rejected")) {
        setError("Unable to load dashboard data. Please try again.");
      }

      setLoading(false);
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, [user, currentHousehold, authLoading, householdLoading]);

  // Balance
  const myBalance = balance?.myBalance || {};

  const totalShare = Number(myBalance.totalShare || 0);
  const netBalance = Number(myBalance.netBalance || 0);

  // Expenses
  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const now = new Date();

  const monthlyExpenses = expenses.reduce((total, expense) => {
    const date = getDate(expense.createdAt || expense.date);

    if (
      date &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    ) {
      return total + Number(expense.amount || 0);
    }

    return total;
  }, 0);

  // Chores
  const pendingChores = chores.filter(
    (chore) =>
      chore.status === "pending" ||
      chore.status === "overdue"
  );

  const overdueChores = chores.filter(
    (chore) => chore.status === "overdue"
  );

  const completedChores = chores.filter(
    (chore) => chore.status === "completed"
  );

  const completionRate =
    chores.length > 0
      ? Math.round((completedChores.length / chores.length) * 100)
      : 0;

  // Recent expenses
  const recentExpenses = [...expenses]
    .sort((a, b) => {
      const dateA = getDate(a.createdAt || a.date)?.getTime() || 0;
      const dateB = getDate(b.createdAt || b.date)?.getTime() || 0;
      return dateB - dateA;
    })
    .slice(0, 5);

  // Upcoming chores
  const upcomingChores = [...pendingChores]
    .sort((a, b) => {
      const dateA = getDate(a.dueDate)?.getTime() || 0;
      const dateB = getDate(b.dueDate)?.getTime() || 0;
      return dateA - dateB;
    })
    .slice(0, 5);

  // Balance transactions
  const balanceTransactions = Array.isArray(balance?.transactions)
    ? balance.transactions.slice(0, 5)
    : [];

  // Loading
  if (authLoading || householdLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F3EE]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#20382F] border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-[#788078]">
            Preparing your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!user || !currentHousehold) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F3EE] p-5">
        <div className="w-full max-w-md rounded-3xl border border-[#EAE9E2] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCE8DD] text-[#B96843]">
            <Home size={28} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#25342C]">
            No household selected
          </h2>

          <p className="mt-2 text-sm text-[#92978F]">
            Please select a household to continue.
          </p>

          <Link
            href="/onboarding"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#20382F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#30483D]"
          >
            Continue
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F3EE] p-4 md:p-7 xl:p-8">

      {/* Page Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#92978F]">
            Welcome back,
          </p>

          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#25342C] md:text-3xl">
            {user.name || "Member"} 👋
          </h1>

          <p className="mt-2 text-sm text-[#858C83]">
            Here's what's happening in your household.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#E8E6DE] bg-white px-4 py-3 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E4ECE5] text-[#426B50]">
            <Home size={19} />
          </div>

          <div>
            <p className="text-[11px] text-[#969A92]">
              Current household
            </p>
            <p className="mt-0.5 max-w-[180px] truncate text-sm font-bold text-[#25342C]">
              {currentHousehold.name}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {/* Hero Overview */}
      <section className="relative mb-7 overflow-hidden rounded-3xl bg-[#182A23] p-6 text-white shadow-[0_12px_35px_rgba(24,42,35,0.12)] md:p-8">

        {/* Decorative background */}
        <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border-[35px] border-white/[0.04]" />
        <div className="pointer-events-none absolute -right-5 -top-16 h-56 w-56 rounded-full bg-[#F0A17B]/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-[-100px] left-[40%] h-60 w-60 rounded-full bg-[#8A81B9]/10 blur-3xl" />

        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">

          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5">
              <Sparkles size={14} className="text-[#F0A17B]" />
              <span className="text-[11px] font-semibold tracking-wide text-[#E2E8E2]">
                HOUSEHOLD OVERVIEW
              </span>
            </div>

            <h2 className="max-w-xl text-2xl font-bold leading-tight md:text-3xl">
              Everything at home,
              <span className="text-[#F0A17B]"> in one place.</span>
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-[#B9C5BC]">
              Keep track of shared expenses, manage daily chores and
              stay connected with everyone in your household.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/expenses"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F0A17B] px-5 py-3 text-sm font-bold text-[#182A23] transition hover:bg-[#FFB18B]"
              >
                <Wallet size={17} />
                Manage Expenses
                <ArrowRight size={16} />
              </Link>

              <Link
                href="/chores"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.14]"
              >
                View Chores
              </Link>
            </div>
          </div>

          {/* Monthly Snapshot */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-sm md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-[#B9C5BC]">
                  Spending this month
                </p>

                <h3 className="mt-2 text-3xl font-bold tracking-tight text-white">
                  {formatCurrency(monthlyExpenses, currency)}
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0A17B]/15 text-[#F0A17B]">
                <CreditCard size={23} />
              </div>
            </div>

            <div className="my-5 h-px bg-white/10" />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] text-[#AAB9AF]">
                  All-time expenses
                </p>
                <p className="mt-1 text-lg font-bold text-white">
                  {formatCurrency(totalExpenses, currency)}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-[#AAB9AF]">
                  Pending chores
                </p>
                <p className="mt-1 text-lg font-bold text-[#F0A17B]">
                  {pendingChores.length}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 text-xs text-[#B9C5BC]">
              <CalendarDays size={14} className="text-[#F0A17B]" />
              {now.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Expenses"
          value={formatCurrency(totalExpenses, currency)}
          subtitle="All recorded expenses"
          icon={Wallet}
          theme="orange"
        />

        <StatCard
          title="Your Total Share"
          value={formatCurrency(totalShare, currency)}
          subtitle="Your share of expenses"
          icon={Receipt}
          theme="lavender"
        />

        <StatCard
          title="Pending Chores"
          value={pendingChores.length}
          subtitle={`${overdueChores.length} overdue tasks`}
          icon={ClipboardList}
          theme="yellow"
        />

        <StatCard
          title="Household Members"
          value={members.length}
          subtitle="Active household members"
          icon={Users}
          theme="sage"
        />
      </section>

      {/* Balance and Chore Progress */}
      <section className="mb-7 grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* Balance Card */}
        <div className="relative overflow-hidden rounded-2xl bg-[#E9E5DA] p-6 xl:col-span-2">
          <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-[#D6C9B8]/50 blur-2xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 text-[#8A674F]">
                  <HandCoins size={19} />
                </div>

                <span className="text-sm font-semibold text-[#756B5F]">
                  Your Balance
                </span>
              </div>

              <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[#28372F]">
                {formatCurrency(netBalance, currency)}
              </h2>

              <p className="mt-2 text-sm text-[#82796D]">
                {netBalance > 0
                  ? "You are owed money by others."
                  : netBalance < 0
                  ? "You need to settle your balance."
                  : "All your balances are settled."}
              </p>

              <Link
                href="/balances"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#25382F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3A5144]"
              >
                View Balances
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="grid min-w-[180px] grid-cols-1 gap-3 sm:w-48">
              <div className="rounded-xl border border-white/70 bg-white/70 p-4">
                <p className="text-xs text-[#8C8377]">
                  Your total share
                </p>
                <p className="mt-2 text-lg font-bold text-[#28372F]">
                  {formatCurrency(totalShare, currency)}
                </p>
              </div>

              <div className="rounded-xl border border-white/70 bg-white/70 p-4">
                <p className="text-xs text-[#8C8377]">
                  Total household spending
                </p>
                <p className="mt-2 text-lg font-bold text-[#28372F]">
                  {formatCurrency(totalExpenses, currency)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Chore Progress */}
        <div className="rounded-2xl border border-[#EAE9E2] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#25342C]">
                Chore Progress
              </h2>
              <p className="mt-1 text-xs text-[#92978F]">
                Household task completion
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAE7F5] text-[#71649D]">
              <CheckCircle2 size={20} />
            </div>
          </div>

          <div className="mt-6 flex items-center gap-5">
            <div
              className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(#8B80B5 ${completionRate}%, #EEEAF5 ${completionRate}% 100%)`,
              }}
            >
              <div className="flex h-[74px] w-[74px] items-center justify-center rounded-full bg-white">
                <span className="text-xl font-extrabold text-[#38334F]">
                  {completionRate}%
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xl font-bold text-[#25342C]">
                  {completedChores.length}
                </p>
                <p className="text-xs text-[#92978F]">
                  Completed
                </p>
              </div>

              <div>
                <p className="text-xl font-bold text-[#B96843]">
                  {pendingChores.length}
                </p>
                <p className="text-xs text-[#92978F]">
                  Still pending
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/chores"
            className="mt-6 flex items-center justify-between border-t border-[#F0EFEA] pt-4 text-xs font-bold text-[#71649D] hover:text-[#514778]"
          >
            Manage chores
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Recent Expenses and Upcoming Chores */}
      <section className="mb-7 grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* Recent Expenses */}
        <div className="rounded-2xl border border-[#EAE9E2] bg-white p-5 shadow-sm md:p-6">
          <SectionHeader
            title="Recent Expenses"
            subtitle="Latest household transactions"
            href="/expenses"
          />

          {recentExpenses.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FCE8DD] text-[#B96843]">
                <Receipt size={22} />
              </div>
              <p className="mt-3 text-sm text-[#92978F]">
                No expenses added yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentExpenses.map((expense, index) => (
                <div
                  key={expense._id || index}
                  className="flex items-center justify-between gap-3 border-b border-[#F1F0EC] pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCE8DD] text-[#B96843]">
                      <Wallet size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#25342C]">
                        {expense.title ||
                          expense.description ||
                          expense.category ||
                          "Household Expense"}
                      </p>

                      <p className="mt-1 text-xs text-[#92978F]">
                        Paid by {getUserName(expense.paidBy)}
                        {" · "}
                        {formatDate(expense.createdAt || expense.date)}
                      </p>
                    </div>
                  </div>

                  <p className="whitespace-nowrap text-sm font-bold text-[#25342C]">
                    {formatCurrency(expense.amount, currency)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Chores */}
        <div className="rounded-2xl border border-[#EAE9E2] bg-white p-5 shadow-sm md:p-6">
          <SectionHeader
            title="Upcoming Chores"
            subtitle="Tasks that need attention"
            href="/chores"
          />

          {upcomingChores.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAE7F5] text-[#71649D]">
                <CheckCircle2 size={22} />
              </div>

              <p className="mt-3 text-sm font-medium text-[#25342C]">
                All caught up!
              </p>
              <p className="mt-1 text-xs text-[#92978F]">
                No pending chores right now.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingChores.map((chore, index) => (
                <div
                  key={chore._id || index}
                  className="flex items-center justify-between gap-3 border-b border-[#F1F0EC] pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAE7F5] text-[#71649D]">
                      <ClipboardList size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#25342C]">
                        {chore.title}
                      </p>

                      <p className="mt-1 text-xs text-[#92978F]">
                        Assigned to {getUserName(chore.assignedTo)}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        chore.status === "overdue"
                          ? "bg-[#FCE5E3] text-[#B94B45]"
                          : "bg-[#F8EED8] text-[#A77A29]"
                      }`}
                    >
                      {chore.status === "overdue" ? (
                        <AlertCircle size={11} />
                      ) : (
                        <Clock3 size={11} />
                      )}

                      {chore.status === "overdue" ? "Overdue" : "Pending"}
                    </span>

                    <p className="mt-2 text-[11px] text-[#92978F]">
                      {formatDate(chore.dueDate)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Members and Transactions */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* Household Members */}
        <div className="rounded-2xl border border-[#EAE9E2] bg-white p-5 shadow-sm md:p-6">
          <SectionHeader
            title="Household Members"
            subtitle="People living together"
            href="/members"
          />

          {members.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#92978F]">
              No members found.
            </p>
          ) : (
            <div className="space-y-4">
              {members.slice(0, 5).map((member, index) => (
                <div
                  key={getId(member) || index}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {member.avatar ? (
                      <img
                        src={member.avatar}
                        alt={member.name || "Member"}
                        className="h-10 w-10 shrink-0 rounded-full border border-[#EAE9E2] object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAE7F5] text-sm font-bold text-[#71649D]">
                        {member.name?.charAt(0)?.toUpperCase() || "M"}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#25342C]">
                        {member.name || "Member"}
                      </p>
                      <p className="truncate text-xs text-[#92978F]">
                        {member.email || ""}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold capitalize ${
                      member.role === "admin"
                        ? "bg-[#FCE8DD] text-[#B96843]"
                        : "bg-[#E4ECE5] text-[#426B50]"
                    }`}
                  >
                    {member.role || "member"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Balance Transactions */}
        <div className="rounded-2xl border border-[#EAE9E2] bg-white p-5 shadow-sm md:p-6">
          <SectionHeader
            title="Balance Transactions"
            subtitle="Recent household settlements"
            href="/balances"
          />

          {balanceTransactions.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E4ECE5] text-[#426B50]">
                <TrendingUp size={22} />
              </div>

              <p className="mt-3 text-sm text-[#92978F]">
                No balance transactions available.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {balanceTransactions.map((transaction, index) => (
                <div
                  key={transaction._id || index}
                  className="flex items-center justify-between gap-3 border-b border-[#F1F0EC] pb-4 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#25342C]">
                      {getUserName(transaction.fromUser)}
                      {" → "}
                      {getUserName(transaction.toUser)}
                    </p>

                    <p className="mt-1 text-xs capitalize text-[#92978F]">
                      {transaction.status || "Balance"}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {transaction.status === "paid" ||
                    transaction.status === "confirmed" ? (
                      <ArrowUpRight size={16} className="text-[#426B50]" />
                    ) : (
                      <ArrowDownRight size={16} className="text-[#B96843]" />
                    )}

                    <p className="text-sm font-bold text-[#25342C]">
                      {formatCurrency(transaction.amount, currency)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-9 border-t border-[#E5E3DA] pt-5 text-center">
        <p className="text-[10px] font-bold tracking-[2px] text-[#969A92]">
          SHARED LIVING, SIMPLIFIED
        </p>
      </footer>
    </div>
  );
}
