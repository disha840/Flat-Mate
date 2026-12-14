

import Link from "next/link";

export default function DashboardContent() {
  const stats = [
    {
      title: "Total Expenses",
      value: "₹12,500",
      subtitle: "Total household spending",
      icon: "₹",
      color: "bg-[#E8F4EC] text-[#176B50]",
    },
    {
      title: "Your Balance",
      value: "₹2,400",
      subtitle: "You are owed",
      icon: "↗",
      color: "bg-[#EAF0FA] text-[#345B91]",
    },
    {
      title: "Household Members",
      value: "4",
      subtitle: "Active members",
      icon: "♙",
      color: "bg-[#FDF3DC] text-[#9A6A13]",
    },
    {
      title: "Grocery Items",
      value: "8",
      subtitle: "Items in your list",
      icon: "🛒",
      color: "bg-[#F8EDED] text-[#A34C4C]",
    },
  ];

  const activities = [
    {
      title: "Electricity Bill",
      detail: "Added by Rahul",
      amount: "₹1,200",
      date: "Today",
    },
    {
      title: "Monthly Grocery",
      detail: "Added by Priya",
      amount: "₹2,500",
      date: "Yesterday",
    },
    {
      title: "Internet Bill",
      detail: "Added by Aman",
      amount: "₹800",
      date: "Yesterday",
    },
  ];

  const chores = [
    ["Clean Kitchen", "Today · Rahul"],
    ["Take Out Trash", "Tomorrow · Priya"],
    ["Clean Living Room", "Friday · Aman"],
  ];

  return (
    <main className="min-w-0 flex-1 bg-[#F6F8F6]">
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8 lg:px-10">

        {/* Welcome Section */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#176B50]">
              Household Overview
            </p>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#1F2937] sm:text-3xl">
              Welcome back, Rahul!
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Here's what's happening in your household today.
            </p>
          </div>

          <Link
            href="/expenses"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176B50] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#12563F]"
          >
            <span className="text-lg">+</span>
            Add Expense
          </Link>
        </section>

        {/* Statistics Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#E8EEE9] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {item.title}
                </p>

                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold ${item.color}`}
                >
                  {item.icon}
                </span>
              </div>

              <h2 className="mt-5 text-2xl font-extrabold text-[#1F2937]">
                {item.value}
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                {item.subtitle}
              </p>
            </div>
          ))}
        </section>

        {/* Expense Chart and Quick Actions */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* Expense Overview */}
          <div className="rounded-2xl border border-[#E8EEE9] bg-white p-6 shadow-sm xl:col-span-2">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#1F2937]">
                  Expense Overview
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Your household spending this year
                </p>
              </div>

              <select className="rounded-lg border border-[#DDF2E7] bg-white px-3 py-2 text-sm text-gray-600 outline-none focus:border-[#176B50]">
                <option>This Year</option>
                <option>This Month</option>
                <option>Last Month</option>
              </select>
            </div>

            <div className="mt-8 flex items-end justify-between gap-3">
              {[
                ["Jan", 45],
                ["Feb", 65],
                ["Mar", 40],
                ["Apr", 85],
                ["May", 60],
                ["Jun", 100],
                ["Jul", 70],
                ["Aug", 55],
              ].map(([month, height]) => (
                <div
                  key={month}
                  className="flex flex-1 flex-col items-center gap-3"
                >
                  <div className="flex h-40 w-full items-end justify-center rounded-lg bg-[#F6F8F6]">
                    <div
                      className="w-2/3 rounded-t-lg bg-[#176B50] transition hover:bg-[#E9B95B]"
                      style={{ height: `${height}%` }}
                    />
                  </div>

                  <span className="text-xs text-gray-400">{month}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl border border-[#E8EEE9] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#1F2937]">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage your household quickly
            </p>

            <div className="mt-6 space-y-3">
              {[
                ["₹", "Add Expense", "/expenses", "bg-[#E8F4EC] text-[#176B50]"],
                ["✓", "Manage Chores", "/chores", "bg-[#FDF3DC] text-[#9A6A13]"],
                ["🛒", "Grocery List", "/groceries", "bg-[#EAF0FA] text-[#345B91]"],
                ["⇄", "View Balances", "/balances", "bg-[#F8EDED] text-[#A34C4C]"],
              ].map(([icon, title, href, color]) => (
                <Link
                  key={title}
                  href={href}
                  className="flex items-center gap-3 rounded-xl border border-[#E8EEE9] p-3 transition hover:border-[#176B50] hover:bg-[#F6F8F6]"
                >
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold ${color}`}>
                    {icon}
                  </span>

                  <span className="text-sm font-semibold text-[#1F2937]">
                    {title}
                  </span>

                  <span className="ml-auto text-gray-400">→</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Recent Expenses and Chores */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">

          {/* Recent Expenses */}
          <div className="rounded-2xl border border-[#E8EEE9] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#1F2937]">
                  Recent Expenses
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Latest household transactions
                </p>
              </div>

              <Link
                href="/expenses"
                className="text-sm font-semibold text-[#176B50] hover:underline"
              >
                View All →
              </Link>
            </div>

            <div className="mt-5 divide-y divide-gray-100">
              {activities.map((activity) => (
                <div
                  key={activity.title}
                  className="flex items-center justify-between gap-3 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F4EC] font-bold text-[#176B50]">
                      ₹
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-[#1F2937]">
                        {activity.title}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {activity.detail} · {activity.date}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm font-bold text-[#1F2937]">
                    {activity.amount}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Chores */}
          <div className="rounded-2xl border border-[#E8EEE9] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#1F2937]">
                  Upcoming Chores
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Household tasks and assignments
                </p>
              </div>

              <Link
                href="/chores"
                className="text-sm font-semibold text-[#176B50] hover:underline"
              >
                View All →
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {chores.map(([task, detail]) => (
                <div
                  key={task}
                  className="flex items-center gap-3 rounded-xl bg-[#F6F8F6] p-4"
                >
                  <div className="h-5 w-5 shrink-0 rounded-md border-2 border-[#176B50]" />

                  <div>
                    <p className="text-sm font-semibold text-[#1F2937]">
                      {task}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {detail}
                    </p>
                  </div>

                  <span className="ml-auto text-xs font-medium text-[#176B50]">
                    Pending
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom Banner */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl bg-[#176B50] p-6 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold">
              Keep your household organized!
            </h2>

            <p className="mt-1 text-sm text-white/75">
              Manage expenses, chores and groceries in one place.
            </p>
          </div>

          <Link
            href="/household"
            className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#176B50] transition hover:bg-[#DDF2E7]"
          >
            View Household →
          </Link>
        </section>

      </div>
    </main>
  );
}
