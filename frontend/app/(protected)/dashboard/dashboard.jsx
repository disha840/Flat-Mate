

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import api from "@/axios/api";
import { useAuth } from "../../context/authcontext";
import { useHousehold } from "../../context/householdContext";

const formatCurrency = (amount = 0, currency = "INR") => {
  // Amount database mein paise mein stored hai.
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

const StatCard = ({ title, value, subtitle, icon, color }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h2 className="text-2xl font-bold text-gray-800 mt-2">
            {value}
          </h2>
          <p className="text-xs text-gray-400 mt-2">{subtitle}</p>
        </div>

        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
};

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

  // Fetch dashboard data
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
        const data = expenseResult.value.data;

        setExpenses(
          getArray(data, ["expenses", "allExpenses", "data"])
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
        const data = choreResult.value.data;

        setChores(
          getArray(data, ["chores", "allChores", "data"])
        );
      } else {
        console.error("Chores API error:", choreResult.reason);
      }

      if (memberResult.status === "fulfilled") {
        const data = memberResult.value.data;

        setMembers(
          getArray(data, ["members", "data"])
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

  // Current user's balance
  const myBalance = balance?.myBalance || {};

  const totalShare = Number(myBalance.totalShare || 0);
  const netBalance = Number(myBalance.netBalance || 0);

  // Total expenses
  const totalExpenses = expenses.reduce((total, expense) => {
    return total + Number(expense.amount || 0);
  }, 0);

  // Pending chores
  const pendingChores = chores.filter((chore) => {
    return (
      chore.status === "pending" ||
      chore.status === "overdue"
    );
  });

  // Completed chores
  const completedChores = chores.filter(
    (chore) => chore.status === "completed"
  );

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

  // Monthly expense chart - last 6 months
  // IMPORTANT: useMemo is before every conditional return.
  const monthlyChart = useMemo(() => {
    const now = new Date();
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      months.push({
        month: date.toLocaleDateString("en-IN", {
          month: "short",
        }),
        year: date.getFullYear(),
        monthIndex: date.getMonth(),
        amount: 0,
      });
    }

    expenses.forEach((expense) => {
      const expenseDate = getDate(
        expense.createdAt || expense.date
      );

      if (!expenseDate) return;

      const monthData = months.find(
        (item) =>
          item.monthIndex === expenseDate.getMonth() &&
          item.year === expenseDate.getFullYear()
      );

      if (monthData) {
        monthData.amount += Number(expense.amount || 0);
      }
    });

    return months;
  }, [expenses]);

  const maxChartAmount = Math.max(
    ...monthlyChart.map((item) => item.amount),
    1
  );

  // Balance transactions
  const balanceTransactions = Array.isArray(balance?.transactions)
    ? balance.transactions.slice(0, 5)
    : [];

  // Loading screen
  if (authLoading || householdLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F8F6]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#176B50] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-500 mt-4">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!user || !currentHousehold) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F8F6]">
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
          <h2 className="text-xl font-bold text-gray-800">
            No household selected
          </h2>
          <p className="text-gray-500 mt-2">
            Please select a household to continue.
          </p>
          <Link
            href="/onboarding"
            className="inline-block mt-5 bg-[#176B50] text-white px-5 py-2 rounded-lg"
          >
            Continue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F6] p-4 md:p-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-gray-500">
            Welcome back,
          </p>

          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mt-1">
            {user.name || "Member"} 👋
          </h1>

          <p className="text-gray-500 text-sm mt-1">
            Here's what's happening in your household.
          </p>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl px-4 py-3 shadow-sm">
          <p className="text-xs text-gray-400">
            Current household
          </p>

          <p className="font-semibold text-[#176B50]">
            {currentHousehold.name}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">
          {error}
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

        <StatCard
          title="Total Expenses"
          value={formatCurrency(totalExpenses, currency)}
          subtitle="All recorded household expenses"
          icon="💰"
          color="bg-green-50"
        />

        <StatCard
          title="Your Total Share"
          value={formatCurrency(totalShare, currency)}
          subtitle="Your share of household expenses"
          icon="🧾"
          color="bg-blue-50"
        />

        <StatCard
          title="Pending Chores"
          value={pendingChores.length}
          subtitle="Tasks waiting to be completed"
          icon="🧹"
          color="bg-yellow-50"
        />

        <StatCard
          title="Household Members"
          value={members.length}
          subtitle="Active household members"
          icon="👥"
          color="bg-purple-50"
        />
      </div>

      {/* Expense Chart and Balance */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

        {/* Monthly Expense Chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Expense Overview
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                Monthly household expenses
              </p>
            </div>

            <Link
              href="/expenses"
              className="text-sm text-[#176B50] font-semibold hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="h-56 flex items-end justify-between gap-3 sm:gap-6">
            {monthlyChart.map((item, index) => {
              const height =
                item.amount === 0
                  ? 4
                  : Math.max(
                      (item.amount / maxChartAmount) * 100,
                      8
                    );

              return (
                <div
                  key={`${item.month}-${item.year}-${index}`}
                  className="flex-1 h-full flex flex-col justify-end items-center"
                >
                  <div className="w-full flex justify-center items-end flex-1">
                    <div
                      title={formatCurrency(item.amount, currency)}
                      className="w-full max-w-12 rounded-t-lg bg-[#176B50] hover:bg-[#238564] transition-all"
                      style={{ height: `${height}%` }}
                    />
                  </div>

                  <p className="text-xs text-gray-500 mt-3">
                    {item.month}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100 flex justify-between text-sm">
            <span className="text-gray-500">
              Last 6 months
            </span>
            <span className="font-semibold text-gray-800">
              {formatCurrency(
                monthlyChart.reduce(
                  (sum, item) => sum + item.amount,
                  0
                ),
                currency
              )}
            </span>
          </div>
        </div>

        {/* Balance Summary */}
        <div className="bg-[#176B50] rounded-2xl p-6 text-white shadow-sm">
          <h2 className="text-lg font-bold">
            Your Balance
          </h2>

          <p className="text-sm text-green-100 mt-1">
            Your current household balance
          </p>

          <div className="mt-8">
            <p className="text-sm text-green-100">
              Net Balance
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {formatCurrency(netBalance, currency)}
            </h2>

            <p className="text-xs text-green-100 mt-2">
              {netBalance > 0
                ? "You are owed money"
                : netBalance < 0
                ? "You owe money"
                : "Your balance is settled"}
            </p>
          </div>

          <div className="border-t border-white/20 mt-8 pt-5">
            <div className="flex justify-between items-center">
              <span className="text-sm text-green-100">
                Total Share
              </span>
              <span className="font-semibold">
                {formatCurrency(totalShare, currency)}
              </span>
            </div>
          </div>

          <Link
            href="/balances"
            className="block text-center bg-white text-[#176B50] rounded-xl py-3 mt-7 font-semibold hover:bg-green-50 transition"
          >
            View Balances
          </Link>
        </div>
      </div>

      {/* Recent Expenses and Upcoming Chores */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

        {/* Recent Expenses */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Recent Expenses
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                Latest household transactions
              </p>
            </div>

            <Link
              href="/expenses"
              className="text-sm text-[#176B50] font-semibold hover:underline"
            >
              View all
            </Link>
          </div>

          {recentExpenses.length === 0 ? (
            <p className="text-center text-gray-400 py-10">
              No expenses added yet.
            </p>
          ) : (
            <div className="space-y-4">
              {recentExpenses.map((expense, index) => (
                <div
                  key={expense._id || index}
                  className="flex items-center justify-between gap-3 border-b border-gray-50 pb-4 last:border-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-green-50 flex items-center justify-center">
                      💸
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800 truncate">
                        {expense.title ||
                          expense.description ||
                          expense.category ||
                          "Household Expense"}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        Paid by {getUserName(expense.paidBy)}
                        {" · "}
                        {formatDate(
                          expense.createdAt || expense.date
                        )}
                      </p>
                    </div>
                  </div>

                  <p className="font-bold text-gray-800 whitespace-nowrap">
                    {formatCurrency(expense.amount, currency)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Chores */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Upcoming Chores
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                Tasks that need your attention
              </p>
            </div>

            <Link
              href="/chores"
              className="text-sm text-[#176B50] font-semibold hover:underline"
            >
              View all
            </Link>
          </div>

          {upcomingChores.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-3xl">🎉</p>
              <p className="text-gray-500 mt-3">
                No pending chores!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingChores.map((chore, index) => (
                <div
                  key={chore._id || index}
                  className="flex items-center justify-between gap-3 border-b border-gray-50 pb-4 last:border-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-yellow-50 flex items-center justify-center">
                      🧹
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800 truncate">
                        {chore.title}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        Assigned to {getUserName(chore.assignedTo)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        chore.status === "overdue"
                          ? "bg-red-50 text-red-600"
                          : "bg-yellow-50 text-yellow-700"
                      }`}
                    >
                      {chore.status === "overdue"
                        ? "Overdue"
                        : "Pending"}
                    </span>

                    <p className="text-xs text-gray-400 mt-2">
                      {formatDate(chore.dueDate)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-gray-100 text-sm text-gray-500">
            Completed chores:{" "}
            <span className="font-semibold text-[#176B50]">
              {completedChores.length}
            </span>
          </div>
        </div>
      </div>

      {/* Household Members and Balance Transactions */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

        {/* Household Members */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Household Members
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                People in your household
              </p>
            </div>

            <Link
              href="/members"
              className="text-sm text-[#176B50] font-semibold hover:underline"
            >
              View all
            </Link>
          </div>

          {members.length === 0 ? (
            <p className="text-center text-gray-400 py-10">
              No members found.
            </p>
          ) : (
            <div className="space-y-4">
              {members.slice(0, 5).map((member, index) => (
                <div
                  key={getId(member) || index}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    {member.avatar ? (
                      <img
                        src={member.avatar}
                        alt={member.name || "Member"}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-green-100 text-[#176B50] flex items-center justify-center font-bold">
                        {member.name?.charAt(0)?.toUpperCase() || "M"}
                      </div>
                    )}

                    <div>
                      <p className="font-semibold text-gray-800">
                        {member.name || "Member"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {member.email || ""}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs bg-green-50 text-[#176B50] px-3 py-1 rounded-full capitalize">
                    {member.role || "member"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Balance Transactions */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Balance Transactions
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                Recent household balances
              </p>
            </div>

            <Link
              href="/balances"
              className="text-sm text-[#176B50] font-semibold hover:underline"
            >
              View all
            </Link>
          </div>

          {balanceTransactions.length === 0 ? (
            <p className="text-center text-gray-400 py-10">
              No balance transactions available.
            </p>
          ) : (
            <div className="space-y-4">
              {balanceTransactions.map((transaction, index) => (
                <div
                  key={transaction._id || index}
                  className="flex items-center justify-between gap-3 border-b border-gray-50 pb-4 last:border-0"
                >
                  <div>
                    <p className="font-semibold text-gray-800">
                      {getUserName(transaction.fromUser)}
                      {" → "}
                      {getUserName(transaction.toUser)}
                    </p>

                    <p className="text-xs text-gray-400 mt-1 capitalize">
                      {transaction.status || "Balance"}
                    </p>
                  </div>

                  <p className="font-bold text-gray-800 whitespace-nowrap">
                    {formatCurrency(transaction.amount, currency)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    
     

      {/* Footer */}
      <div className="text-center text-xs text-gray-400 mt-8">
        SHARED LIVING, SIMPLIFIED
      </div>
    </div>
  );
}
