"use client";

import Link from "next/link";

export default function Home() {
  const features = [
    {
      icon: "₹",
      title: "Expense Splitting",
      description:
        "Track shared expenses, split bills fairly and always know who owes whom.",
      color: "bg-[#DDF2E7] text-[#176B50]",
    },
    {
      icon: "✓",
      title: "Chore Management",
      description:
        "Assign household tasks, manage responsibilities and keep your home organized.",
      color: "bg-[#FFF2D8] text-[#A47720]",
    },
    {
      icon: "🛒",
      title: "Shared Grocery List",
      description:
        "Create a common shopping list and keep everyone updated on household essentials.",
      color: "bg-[#E8EFFB] text-[#45679B]",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Create Your Account",
      description: "Sign up and create your personal FlatMate account.",
    },
    {
      number: "02",
      title: "Create or Join a Home",
      description:
        "Start a household or join your roommates using an invitation code.",
    },
    {
      number: "03",
      title: "Manage Together",
      description:
        "Split expenses, organize chores and manage groceries in one place.",
    },
  ];

  const activities = [
    ["⚡", "Electricity Bill", "Added by Rahul", "₹1,200"],
    ["🛒", "Monthly Grocery", "Added by Priya", "₹2,500"],
    ["🌐", "Internet Bill", "Added by Aman", "₹800"],
  ];

  return (
    <main className="w-full flex-1 bg-white">

      {/* HERO SECTION */}
      <section className="w-full overflow-hidden bg-[#F6F8F6]">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-14 lg:px-10 lg:py-24">

          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#DDF2E7] bg-white px-4 py-2 text-sm font-semibold text-[#176B50]">
              <span className="h-2 w-2 rounded-full bg-[#176B50]" />
              Better living starts together
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-[#1F2937] sm:text-5xl lg:text-6xl">
              Shared Living,
              <span className="block text-[#176B50]">
                Simplified.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 sm:text-lg">
              Manage expenses, split bills, organize chores and keep your
              household in sync. Everything you need for stress-free shared
              living.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
              href='/'
              
                className="rounded-xl bg-[#176B50] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#176B50]/20 transition hover:-translate-y-1 hover:bg-[#12563F]"
              >
                Get Started →
              </Link>

              <Link
                href="#how-it-works"
                className="rounded-xl border border-[#D5E3D9] bg-white px-7 py-3.5 text-sm font-bold text-[#176B50] transition hover:bg-[#DDF2E7]"
              >
                How It Works
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <span className="font-bold text-[#176B50]">✓</span>
                Easy expense tracking
              </span>

              <span className="flex items-center gap-2">
                <span className="font-bold text-[#176B50]">✓</span>
                Organized household
              </span>
            </div>
          </div>

          {/* DASHBOARD PREVIEW */}
          <div className="relative min-w-0">
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#DDF2E7] blur-3xl" />
            <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-[#E9B95B]/20 blur-3xl" />

            <div className="relative rounded-3xl border border-[#E4EBE5] bg-white p-5 shadow-2xl shadow-[#176B50]/10 sm:p-7">

              <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-5">
                <div>
                  <p className="text-xs font-medium text-gray-400">
                    YOUR HOUSEHOLD
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#1F2937]">
                    Green Valley Home
                  </h3>
                </div>

                <div className="shrink-0 rounded-full bg-[#DDF2E7] px-3 py-1.5 text-xs font-semibold text-[#176B50]">
                  ● Active
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#F0F8F3] p-4">
                  <p className="text-xs text-gray-500">Total Expenses</p>
                  <h3 className="mt-2 text-xl font-extrabold text-[#176B50] sm:text-2xl">
                    ₹12,500
                  </h3>
                  <p className="mt-1 text-xs text-gray-400">This month</p>
                </div>

                <div className="rounded-2xl bg-[#FFF8E9] p-4">
                  <p className="text-xs text-gray-500">Your Balance</p>
                  <h3 className="mt-2 text-xl font-extrabold text-[#A47720] sm:text-2xl">
                    ₹2,400
                  </h3>
                  <p className="mt-1 text-xs text-gray-400">You are owed</p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-[#1F2937]">
                    Recent Activities
                  </h3>
                  <span className="cursor-pointer text-xs font-semibold text-[#176B50]">
                    View All →
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {activities.map(([icon, title, detail, amount]) => (
                    <div
                      key={title}
                      className="flex min-w-0 items-center gap-3"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0F8F3] text-lg">
                        {icon}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#1F2937]">
                          {title}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {detail}
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-bold text-[#1F2937]">
                        {amount}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-[#176B50] p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-white/70">
                      Household Tasks
                    </p>
                    <p className="mt-1 font-semibold">
                      Keep everything on track!
                    </p>
                  </div>
                  <span className="text-2xl">✓</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section
        id="features"
        className="w-full px-5 py-16 sm:px-8 lg:px-10 lg:py-24"
      >
        <div className="mx-auto w-full max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-[#176B50]">
              What FlatMate Offers
            </p>

            <h2 className="mt-4 text-3xl font-extrabold text-[#1F2937] sm:text-4xl">
              Everything Your Household Needs
            </h2>

            <p className="mt-4 leading-7 text-gray-500">
              Say goodbye to messy calculations and confusing
              responsibilities. Manage your shared home from one simple
              platform.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-[#E8EEE9] bg-white p-7 transition duration-300 hover:-translate-y-2 hover:border-[#B8DCC7] hover:shadow-xl hover:shadow-[#176B50]/5 sm:p-8"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-bold ${feature.color}`}
                >
                  {feature.icon}
                </div>

                <h3 className="mt-6 text-xl font-bold text-[#1F2937]">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="w-full bg-[#F6F8F6] px-5 py-16 sm:px-8 lg:px-10 lg:py-24"
      >
        <div className="mx-auto w-full max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-[#176B50]">
              Simple Process
            </p>

            <h2 className="mt-4 text-3xl font-extrabold text-[#1F2937] sm:text-4xl">
              Get Started in 3 Easy Steps
            </h2>

            <p className="mt-4 leading-7 text-gray-500">
              Setting up your shared household has never been easier.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-8">
            {steps.map((step, index) => (
              <div key={step.number} className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#176B50] text-xl font-extrabold text-white shadow-lg shadow-[#176B50]/20">
                  {step.number}
                </div>

                <h3 className="mt-6 text-xl font-bold text-[#1F2937]">
                  {step.title}
                </h3>

                <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-gray-500">
                  {step.description}
                </p>

                {index !== 2 && (
                  <div className="absolute left-[calc(50%+55px)] top-8 hidden h-px w-[calc(100%-70px)] border-t-2 border-dashed border-[#B8DCC7] md:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="w-full px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="mx-auto w-full max-w-6xl overflow-hidden rounded-3xl bg-[#176B50] px-6 py-14 text-center sm:px-12 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#DDF2E7]">
            Your Home, Your Team
          </p>

          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-extrabold leading-tight text-white sm:text-4xl">
            Make Shared Living Easier, Starting Today.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            Bring your roommates together and manage your household without
            the everyday confusion.
          </p>

          <Link
          href='/'
            className="mt-8 inline-flex rounded-xl bg-white px-8 py-4 text-sm font-bold text-[#176B50] transition hover:-translate-y-1 hover:bg-[#DDF2E7]"
          >
            Create Your Free Account →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full border-t border-[#E8EEE9] bg-[#F6F8F6] px-5 py-12 sm:px-8 lg:px-10">
        <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-10 sm:flex-row">
          <div className="max-w-sm">
            <Link
              href="/"
              className="text-2xl font-extrabold tracking-tight text-[#176B50]"
            >
              FlatMate<span className="text-[#E9B95B]">.</span>
            </Link>

            <p className="mt-4 text-sm leading-7 text-gray-500">
              Making shared living simpler, more organized and stress-free.
              One household at a time.
            </p>
          </div>

          <div className="flex flex-wrap gap-12">
            <div>
              <h4 className="font-bold text-[#1F2937]">Explore</h4>
              <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500">
                <Link href="#features" className="hover:text-[#176B50]">
                  Features
                </Link>
                <Link href="#how-it-works" className="hover:text-[#176B50]">
                  How It Works
                </Link>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-[#1F2937]">Account</h4>
              <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500">
                {/* <Link href="/login" className="hover:text-[#176B50]">
                  Login
                </Link> */}
                {/* <Link href="/register" className="hover:text-[#176B50]">
                  Sign Up
                </Link> */}
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 w-full max-w-7xl border-t border-[#E1E9E2] pt-6 text-center text-xs text-gray-400">
          © 2026 FlatMate. All rights reserved.
        </div>
      </footer>

    </main>
  );
}
