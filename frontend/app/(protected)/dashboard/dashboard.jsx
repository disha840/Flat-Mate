

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import api from "@/axios/api";
import { useAuth } from "../../context/authcontext";
import { useHousehold } from "../../context/householdContext";

import {
  Wallet,
  ArrowRight,
  Sparkles,
  Home,
  AlertCircle,
  TrendingUp,
} from "lucide-react";

import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

const CHART_COLORS = [
  "#B96843",
  "#71649D",
  "#426B50",
  "#D6A84F",
  "#6B9A91",
  "#C77D91",
  "#8A674F",
  "#8296B5",
];

const formatCurrency = (amount = 0, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format((Number(amount) || 0) / 100);
};

const formatCompactCurrency = (amount = 0) => {
  const value = (Number(amount) || 0) / 100;

  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }

  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(1)}k`;
  }

  return `₹${Math.round(value)}`;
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

const getDate = (date) => {
  if (!date) return null;

  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const ChartCard = ({ title, subtitle, children }) => (
  <div className="min-w-0 rounded-2xl border border-[#EAE9E2] bg-white p-5 shadow-sm md:p-6">
    <div className="mb-5">
      <h2 className="text-base font-bold text-[#25342C]">{title}</h2>
      <p className="mt-1 text-xs text-[#92978F]">{subtitle}</p>
    </div>

    {children}
  </div>
);

const EmptyChart = ({ message }) => (
  <div className="flex h-[260px] items-center justify-center text-center">
    <div>
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F3EE] text-[#92978F]">
        <TrendingUp size={22} />
      </div>

      <p className="mt-3 text-sm text-[#92978F]">{message}</p>
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label, currency = "INR" }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-[#EAE9E2] bg-white px-4 py-3 shadow-lg">
      {label && (
        <p className="mb-2 text-xs font-semibold text-[#788078]">
          {label}
        </p>
      )}

      {payload.map((item, index) => (
        <div key={index} className="flex items-center gap-2 text-sm">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: item.color || item.fill }}
          />

          <span className="text-[#788078]">{item.name}:</span>

          <span className="font-bold text-[#25342C]">
            {typeof item.value === "number"
              ? formatCurrency(item.value, currency)
              : item.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { user, authLoading } = useAuth();
  const { currentHousehold, householdLoading } = useHousehold();

  const [expenses, setExpenses] = useState([]);
  const [balance, setBalance] = useState(null);
  const [chores, setChores] = useState([]);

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
      ]);

      if (!isMounted) return;

      const [expenseResult, balanceResult, choreResult] = results;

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

  const myBalance = balance?.myBalance || {};
  const totalShare = Number(myBalance.totalShare || 0);

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const monthlyExpenseData = useMemo(() => {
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
      const date = getDate(expense.createdAt || expense.date);
      if (!date) return;

      const bucket = months.find(
        (item) =>
          item.monthIndex === date.getMonth() &&
          item.year === date.getFullYear()
      );

      if (bucket) {
        bucket.amount += Number(expense.amount || 0);
      }
    });

    return months;
  }, [expenses]);

  const categoryData = useMemo(() => {
    const categoryMap = {};

    expenses.forEach((expense) => {
      const category =
        expense.category?.toString().trim() || "Other";

      categoryMap[category] =
        (categoryMap[category] || 0) +
        Number(expense.amount || 0);
    });

    return Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const shareComparisonData = useMemo(() => {
    const remaining = Math.max(totalExpenses - totalShare, 0);

    return [
      { name: "Your share", value: totalShare },
      { name: "Remaining", value: remaining },
    ];
  }, [totalExpenses, totalShare]);

  const sharePercentage =
    totalExpenses > 0
      ? Math.min(
          Math.round((totalShare / totalExpenses) * 100),
          100
        )
      : 0;

  const completedChores = chores.filter(
    (chore) => chore.status === "completed"
  );

  const overdueChores = chores.filter(
    (chore) => chore.status === "overdue"
  );

  const pendingChoreCount = chores.filter(
    (chore) => chore.status === "pending"
  ).length;

  const choreChartData = [
    { name: "Completed", value: completedChores.length },
    { name: "Pending", value: pendingChoreCount },
    { name: "Overdue", value: overdueChores.length },
  ].filter((item) => item.value > 0);

  const completionRate =
    chores.length > 0
      ? Math.round(
          (completedChores.length / chores.length) * 100
        )
      : 0;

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
            href="/households"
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
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-[#182A23] p-6 text-white shadow-[0_12px_35px_rgba(24,42,35,0.12)] md:p-8">
        <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border-[35px] border-white/[0.04]" />

        <div className="pointer-events-none absolute -right-5 -top-16 h-56 w-56 rounded-full bg-[#F0A17B]/10 blur-3xl" />

        <div className="pointer-events-none absolute bottom-[-100px] left-[40%] h-60 w-60 rounded-full bg-[#8A81B9]/10 blur-3xl" />

        <div className="relative z-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5">
            <Sparkles size={14} className="text-[#F0A17B]" />

            <span className="text-[11px] font-semibold tracking-wide text-[#E2E8E2]">
              HOUSEHOLD OVERVIEW
            </span>
          </div>

          <h2 className="max-w-xl text-2xl font-bold leading-tight md:text-4xl">
            Everything at home,
            <span className="text-[#F0A17B]">
              {" "}in one place.
            </span>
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
      </section>

      {/* Expense Analytics */}
      <section className="mb-7">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[#25342C]">
            Expense Analytics
          </h2>

          <p className="mt-1 text-sm text-[#92978F]">
            Understand where your household money is going.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* Monthly Expense Trend */}
          <ChartCard
            title="Monthly Expense Trend"
            subtitle="Household spending over the last 6 months"
          >
            {monthlyExpenseData.some(
              (item) => item.amount > 0
            ) ? (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart
                  data={monthlyExpenseData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="expenseGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#B96843"
                        stopOpacity={0.3}
                      />

                      <stop
                        offset="95%"
                        stopColor="#B96843"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#EEEDE8"
                  />

                  <XAxis
                    dataKey="month"
                    tick={{
                      fill: "#92978F",
                      fontSize: 12,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tickFormatter={formatCompactCurrency}
                    tick={{
                      fill: "#92978F",
                      fontSize: 11,
                    }}
                    axisLine={false}
                    tickLine={false}
                    width={55}
                  />

                  <Tooltip
                    content={
                      <CustomTooltip currency={currency} />
                    }
                  />

                  <Area
                    type="monotone"
                    dataKey="amount"
                    name="Expenses"
                    stroke="#B96843"
                    strokeWidth={3}
                    fill="url(#expenseGradient)"
                    activeDot={{
                      r: 6,
                      fill: "#B96843",
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart message="No expense data available for these months." />
            )}
          </ChartCard>

          {/* Category Breakdown */}
          <ChartCard
            title="Expense by Category"
            subtitle="How your household spending is distributed"
          >
            {categoryData.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-center">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={95}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell
                          key={`category-${entry.name}`}
                          fill={
                            CHART_COLORS[
                              index % CHART_COLORS.length
                            ]
                          }
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      content={
                        <CustomTooltip currency={currency} />
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="max-h-[250px] space-y-3 overflow-y-auto pr-2">
                  {categoryData.map((item, index) => {
                    const percentage =
                      totalExpenses > 0
                        ? Math.round(
                            (item.value / totalExpenses) * 100
                          )
                        : 0;

                    return (
                      <div key={item.name}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{
                                backgroundColor:
                                  CHART_COLORS[
                                    index % CHART_COLORS.length
                                  ],
                              }}
                            />

                            <span className="truncate text-xs font-semibold capitalize text-[#59645B]">
                              {item.name}
                            </span>
                          </div>

                          <span className="shrink-0 text-xs font-bold text-[#25342C]">
                            {percentage}%
                          </span>
                        </div>

                        <p className="ml-[18px] mt-1 text-[11px] text-[#92978F]">
                          {formatCurrency(item.value, currency)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <EmptyChart message="Add expenses to see category breakdown." />
            )}
          </ChartCard>
        </div>
      </section>

      {/* Share and Chore Analytics */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* Your Share Chart */}
        <ChartCard
          title="Your Share vs Household Spending"
          subtitle="Your recorded expense share compared with remaining spending"
        >
          {totalExpenses > 0 ? (
            <>
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <ResponsiveContainer width="100%" height={230}>
                  <PieChart>
                    <Pie
                      data={shareComparisonData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={92}
                      paddingAngle={3}
                      stroke="none"
                    >
                      <Cell fill="#71649D" />
                      <Cell fill="#EAE7F5" />
                    </Pie>

                    <Tooltip
                      content={
                        <CustomTooltip currency={currency} />
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="w-full space-y-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-[#71649D]" />

                      <p className="text-xs font-medium text-[#92978F]">
                        Your total share
                      </p>
                    </div>

                    <p className="ml-5 mt-1 text-xl font-bold text-[#25342C]">
                      {formatCurrency(totalShare, currency)}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-[#EAE7F5]" />

                      <p className="text-xs font-medium text-[#92978F]">
                        Remaining household spending
                      </p>
                    </div>

                    <p className="ml-5 mt-1 text-xl font-bold text-[#25342C]">
                      {formatCurrency(
                        Math.max(totalExpenses - totalShare, 0),
                        currency
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F4F1FA] p-3">
                    <p className="text-xs text-[#71649D]">
                      Your share of total expenses
                    </p>

                    <p className="mt-1 text-2xl font-extrabold text-[#514778]">
                      {sharePercentage}%
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-5 text-[#92978F]">
                This comparison uses your total share from the balance
                summary and total recorded household expenses.
              </p>
            </>
          ) : (
            <EmptyChart message="No household expenses available yet." />
          )}
        </ChartCard>

        {/* Chore Status Chart */}
        <ChartCard
          title="Chore Status Overview"
          subtitle="Current status of household tasks"
        >
          {chores.length > 0 ? (
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={choreChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={95}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {choreChartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={
                          entry.name === "Completed"
                            ? "#426B50"
                            : entry.name === "Pending"
                            ? "#D6A84F"
                            : "#C65B53"
                        }
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="w-full space-y-4">
                {[
                  {
                    label: "Completed",
                    count: completedChores.length,
                    color: "#426B50",
                  },
                  {
                    label: "Pending",
                    count: pendingChoreCount,
                    color: "#D6A84F",
                  },
                  {
                    label: "Overdue",
                    count: overdueChores.length,
                    color: "#C65B53",
                  },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{
                            backgroundColor: item.color,
                          }}
                        />

                        <span className="text-sm text-[#788078]">
                          {item.label}
                        </span>
                      </div>

                      <span className="text-sm font-bold text-[#25342C]">
                        {item.count}
                      </span>
                    </div>

                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#F0EFEA]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${
                            chores.length
                              ? (item.count / chores.length) * 100
                              : 0
                          }%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}

                <div className="rounded-xl bg-[#E4ECE5] p-3">
                  <p className="text-xs text-[#426B50]">
                    Overall completion rate
                  </p>

                  <p className="mt-1 text-2xl font-extrabold text-[#294B35]">
                    {completionRate}%
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <EmptyChart message="No chores available to show." />
          )}
        </ChartCard>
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
