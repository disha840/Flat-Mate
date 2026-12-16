
"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Wallet,
  ClipboardCheck,
  ShoppingBasket,
  Check,
  Users,
  ShieldCheck,
  Sparkles,
  CircleDollarSign,
  CalendarDays,
  Bell,
  Plus,
  House,
} from "lucide-react";

export default function Home() {
  const features = [
    {
      number: "01",
      icon: Wallet,
      title: "Shared Expenses",
      description:
        "Split rent, groceries and everyday bills fairly. Always know who paid and who owes.",
      image:
        "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=85",
      bg: "bg-[#E8DED1]",
      iconColor: "text-[#80644D]",
    },
    {
      number: "02",
      icon: ClipboardCheck,
      title: "Household Chores",
      description:
        "Share responsibilities, assign tasks and keep your household running smoothly.",
      image:
        "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=85",
      bg: "bg-[#DFE9D7]",
      iconColor: "text-[#526B50]",
    },
    {
      number: "03",
      icon: ShoppingBasket,
      title: "Smart Grocery Lists",
      description:
        "Create shared shopping lists, track essentials and never miss household supplies.",
      image:
        "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85",
      bg: "bg-[#DFE6E4]",
      iconColor: "text-[#526C67]",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Create Your Account",
      description:
        "Sign up and create your personal FlatMate account in just a few moments.",
    },
    {
      number: "02",
      title: "Bring Your Flatmates",
      description:
        "Create a household and invite your roommates using a unique household code.",
    },
    {
      number: "03",
      title: "Live Better Together",
      description:
        "Manage expenses, chores and groceries together from one simple place.",
    },
  ];

  const activities = [
    {
      icon: Wallet,
      title: "Electricity Bill",
      detail: "Added by Rahul",
      amount: "₹1,200",
      bg: "bg-[#E8DED1]",
      color: "text-[#80644D]",
    },
    {
      icon: ShoppingBasket,
      title: "Monthly Grocery",
      detail: "Added by Priya",
      amount: "₹2,500",
      bg: "bg-[#DFE9D7]",
      color: "text-[#526B50]",
    },
    {
      icon: House,
      title: "Internet Bill",
      detail: "Added by Aman",
      amount: "₹800",
      bg: "bg-[#DFE6E4]",
      color: "text-[#526C67]",
    },
  ];

  const testimonials = [
    {
      name: "Aarav Sharma",
      role: "Flatmate in Pune",
      quote:
        "Finally, we don't have to calculate everyone's expenses manually. Everything is in one place.",
      initials: "AS",
      bg: "bg-[#E8DED1]",
    },
    {
      name: "Priya Mehta",
      role: "Working Professional",
      quote:
        "The shared chores and grocery lists make managing our apartment so much easier.",
      initials: "PM",
      bg: "bg-[#DFE9D7]",
    },
    {
      name: "Rohan Verma",
      role: "Student",
      quote:
        "It's simple, organized and exactly what we needed to manage our shared home.",
      initials: "RV",
      bg: "bg-[#DFE6E4]",
    },
  ];

  return (
    <main className="w-full overflow-hidden bg-[#FBFAF7] text-[#25312B]">

      {/* HERO SECTION */}
      <section className="relative bg-[#F4F1E9]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-24">

          {/* Hero Content */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DED9CD] bg-white/70 px-4 py-2 text-xs font-semibold tracking-wide text-[#58665D]">
              <Sparkles size={14} className="text-[#C88768]" />
              SHARED LIVING, SIMPLIFIED
            </div>

            <h1 className="mt-7 max-w-xl text-5xl font-bold leading-[1.12] tracking-tight text-[#20382F] sm:text-6xl lg:text-[68px]">
              Your Home.
              <br />
              Your People.
              <br />
              <span className="text-[#A47B61]">
                Everything in Sync.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-[#69736C] sm:text-lg">
              Managing a shared home shouldn't feel like work.
              Keep expenses fair, chores organized and groceries
              sorted — all in one beautiful place.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/"
                className="group inline-flex items-center gap-3 rounded-xl bg-[#20382F] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#20382F]/10 transition duration-300 hover:-translate-y-1 hover:bg-[#304A3B]"
              >
                Get Started
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D9D4C9] bg-white/70 px-7 py-4 text-sm font-semibold text-[#39483F] transition hover:bg-white"
              >
                Discover More
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#69736C]">
              <span className="flex items-center gap-2">
                <Check size={16} className="text-[#6B8768}" />
                Easy expense tracking
              </span>
              <span className="flex items-center gap-2">
                <Check size={16} className="text-[#6B8768]" />
                One organized home
              </span>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="relative mx-auto w-full max-w-[550px]">

            <div className="absolute -right-8 top-5 h-48 w-48 rounded-full bg-[#E8DED1] blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-[#DCE6D3] blur-3xl" />

            <div className="relative overflow-hidden rounded-[30px] border-[8px] border-white shadow-2xl shadow-[#5C5140]/10">
              <img
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=90"
                alt="Friends enjoying time together"
                className="h-[420px] w-full object-cover sm:h-[510px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#17251E]/75 via-transparent to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                <p className="text-xs font-semibold tracking-[0.2em] text-white/70">
                  BETTER TOGETHER
                </p>
                <h2 className="mt-2 max-w-xs text-3xl font-semibold leading-tight text-white">
                  Make every shared moment simpler.
                </h2>
              </div>
            </div>

            {/* Floating balance card */}
            <div className="absolute -left-5 top-12 w-[190px] rounded-2xl border border-white/80 bg-[#FBFAF7] p-4 shadow-xl sm:-left-12">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-[#DFE9D7] p-2">
                  <CircleDollarSign size={18} className="text-[#526B50]" />
                </div>
                <span className="text-xs font-semibold text-[#69736C]">
                  Your balance
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#20382F]">
                ₹2,400
              </p>
              <p className="mt-1 text-xs text-[#8A948C]">
                You're owed this month
              </p>
            </div>

            {/* Floating task card */}
            <div className="absolute -right-3 bottom-16 rounded-2xl border border-white/80 bg-white p-4 shadow-xl sm:-right-9">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8DED1]">
                  <ClipboardCheck size={20} className="text-[#80644D]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#25312B]">
                    Household tasks
                  </p>
                  <p className="mt-1 text-xs text-[#8A948C]">
                    Everyone is on track!
                  </p>
                </div>
                <div className="ml-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#DFE9D7]">
                  <Check size={15} className="text-[#526B50]" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom brand strip */}
        <div className="border-t border-[#E4DED2] bg-[#FBFAF7]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-5 px-5 py-7 sm:px-8 lg:justify-between lg:px-10">
            {[
              "Fair Expenses",
              "Shared Responsibilities",
              "Better Organization",
              "One Happy Home",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-sm font-semibold text-[#7D857D]"
              >
                <Check size={15} className="text-[#A47B61]" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTRODUCTION SECTION */}
      <section className="px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-20">

          <div className="relative">
            <div className="overflow-hidden rounded-[28px]">
              <img
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85"
                alt="Warm and beautifully organized shared home interior"
                className="h-[370px] w-full object-cover sm:h-[470px]"
              />
            </div>

            <div className="absolute -bottom-6 -right-3 max-w-[220px] rounded-2xl border border-[#E9E3D8] bg-[#FBFAF7] p-5 shadow-xl sm:-right-6">
              <p className="text-4xl font-bold text-[#20382F]">01</p>
              <p className="mt-2 text-sm font-semibold text-[#25312B]">
                Home management, made effortless.
              </p>
              <p className="mt-1 text-xs leading-5 text-[#858C85]">
                Everything your household needs in one place.
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#A47B61]">
              A BETTER WAY TO LIVE TOGETHER
            </p>

            <h2 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-[#20382F] sm:text-5xl">
              Less confusion.
              <br />
              <span className="text-[#A47B61]">More living.</span>
            </h2>

            <p className="mt-6 text-base leading-8 text-[#747D75]">
              Sharing a home is about creating memories, not worrying
              about who paid the last electricity bill or whose turn
              it is to clean the kitchen.
            </p>

            <p className="mt-4 text-base leading-8 text-[#747D75]">
              FlatMate brings all your household essentials together
              so everyone stays informed, responsible and connected.
            </p>

            <div className="mt-9 space-y-5">
              {[
                {
                  icon: ShieldCheck,
                  title: "Transparent Expenses",
                  desc: "Know exactly where your shared money goes.",
                },
                {
                  icon: Users,
                  title: "Better Coordination",
                  desc: "Keep every flatmate on the same page.",
                },
                {
                  icon: CalendarDays,
                  title: "Organized Everyday Life",
                  desc: "Never lose track of household responsibilities.",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-4">
                  <div className="rounded-xl bg-[#E8DED1] p-3">
                    <item.icon size={21} className="text-[#80644D]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#25312B]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-[#858C85]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="bg-[#F4F1E9] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.2em] text-[#A47B61]">
                EVERYTHING IN ONE PLACE
              </p>
              <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#20382F] sm:text-5xl">
                Your home, under control.
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-[#747D75]">
              Three simple tools to make shared living more organized,
              transparent and stress-free.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group overflow-hidden rounded-[24px] border border-[#E9E3D8] bg-[#FBFAF7] transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-[#514B3E]/10"
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={feature.image}
                      alt={feature.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-[#39483F]">
                      {feature.number}
                    </span>
                  </div>

                  <div className="p-7">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${feature.bg}`}>
                      <Icon size={22} className={feature.iconColor} />
                    </div>

                    <h3 className="mt-5 text-xl font-bold text-[#25312B]">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-[#7A837B]">
                      {feature.description}
                    </p>

                    <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-[#526B50]">
                      Made simple
                      <ArrowRight size={16} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DASHBOARD PREVIEW */}
      <section className="px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.2em] text-[#A47B61]">
              YOUR HOUSEHOLD AT A GLANCE
            </p>
            <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#20382F] sm:text-5xl">
              Everything connected.
              <br />
              Everything organized.
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#747D75] sm:text-base">
              One simple dashboard to see your household expenses,
              balances and everyday activities.
            </p>
          </div>

          <div className="relative mt-14 overflow-hidden rounded-[28px] border border-[#E9E3D8] bg-[#F4F1E9] p-4 shadow-xl shadow-[#514B3E]/5 sm:p-8 lg:p-12">

            <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-[#E8E2D8] bg-[#FBFAF7] shadow-2xl">

              <div className="flex items-center justify-between border-b border-[#EAE6DE] px-5 py-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#20382F]">
                    <House size={17} className="text-white" />
                  </div>
                  <span className="font-bold text-[#20382F]">FlatMate</span>
                </div>

                <div className="flex items-center gap-4">
                  <Bell size={18} className="text-[#788078]" />
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8DED1] text-xs font-bold text-[#80644D]">
                    DM
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-[190px_1fr]">
                <div className="hidden border-r border-[#EAE6DE] p-5 md:block">
                  <p className="text-[10px] font-bold tracking-widest text-[#9A9F97]">
                    WORKSPACE
                  </p>

                  <div className="mt-5 space-y-5">
                    {[
                      ["Overview", true],
                      ["Expenses", false],
                      ["Balances", false],
                      ["Chores", false],
                      ["Groceries", false],
                      ["Members", false],
                    ].map(([label, active]) => (
                      <div
                        key={label}
                        className={`flex items-center gap-2 text-xs font-semibold ${
                          active ? "text-[#20382F]" : "text-[#929A92]"
                        }`}
                      >
                        {active && <span className="h-4 w-1 rounded-full bg-[#A47B61]" />}
                        {label}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="min-w-0 p-5 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#8B948B]">
                        WELCOME BACK
                      </p>
                      <h3 className="mt-1 text-xl font-bold text-[#25312B]">
                        Green Valley Home
                      </h3>
                    </div>

                    <span className="rounded-full bg-[#DFE9D7] px-3 py-1.5 text-xs font-semibold text-[#526B50]">
                      ● Active household
                    </span>
                  </div>

                  <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-3">
                    <div className="rounded-xl bg-[#E8DED1] p-4">
                      <p className="text-xs text-[#80644D]">Total Expenses</p>
                      <p className="mt-3 text-xl font-bold text-[#493C30] sm:text-2xl">
                        ₹12,500
                      </p>
                      <p className="mt-1 text-[10px] text-[#8C7662]">
                        This month
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#DFE9D7] p-4">
                      <p className="text-xs text-[#526B50]">You are owed</p>
                      <p className="mt-3 text-xl font-bold text-[#304C37] sm:text-2xl">
                        ₹2,400
                      </p>
                      <p className="mt-1 text-[10px] text-[#70866C]">
                        Pending balance
                      </p>
                    </div>

                    <div className="col-span-2 rounded-xl bg-[#DFE6E4] p-4 lg:col-span-1">
                      <p className="text-xs text-[#526C67]">Household Members</p>
                      <p className="mt-3 text-xl font-bold text-[#354E49] sm:text-2xl">
                        04
                      </p>
                      <p className="mt-1 text-[10px] text-[#71827D]">
                        Living together
                      </p>
                    </div>
                  </div>

                  <div className="mt-7">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-[#25312B]">
                        Recent Activities
                      </h4>
                      <span className="text-xs font-semibold text-[#A47B61]">
                        View all →
                      </span>
                    </div>

                    <div className="mt-4 space-y-4">
                      {activities.map((activity) => {
                        const Icon = activity.icon;

                        return (
                          <div
                            key={activity.title}
                            className="flex items-center gap-3"
                          >
                            <div className={`rounded-xl p-3 ${activity.bg}`}>
                              <Icon size={18} className={activity.color} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-[#25312B]">
                                {activity.title}
                              </p>
                              <p className="mt-1 text-xs text-[#929A92]">
                                {activity.detail}
                              </p>
                            </div>

                            <p className="text-sm font-bold text-[#25312B]">
                              {activity.amount}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E9E3D8] bg-white p-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-[#E8DED1] p-2">
                        <CalendarDays size={18} className="text-[#80644D]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#25312B]">
                          Household tasks
                        </p>
                        <p className="mt-1 text-xs text-[#929A92]">
                          Stay on top of everyday work.
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-semibold text-[#526B50]">
                      View tasks →
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-5 text-center text-xs text-[#8B9188]">
              An illustrative preview of the FlatMate experience.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="bg-[#F4F1E9] px-5 py-20 sm:px-8 lg:px-10 lg:py-28"
      >
        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.2em] text-[#A47B61]">
              THREE SIMPLE STEPS
            </p>
            <h2 className="mt-4 text-4xl font-bold text-[#20382F] sm:text-5xl">
              Getting started is easy.
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#747D75]">
              Bring your household together in just a few simple steps.
            </p>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className="relative rounded-[22px] border border-[#E6E0D5] bg-[#FBFAF7] p-7 sm:p-9"
              >
                <div className="flex items-center justify-between">
                  <span className="text-5xl font-bold tracking-tight text-[#DED8CB]">
                    {step.number}
                  </span>
                  {index === 0 && <Users className="text-[#A47B61]" size={25} />}
                  {index === 1 && <House className="text-[#A47B61]" size={25} />}
                  {index === 2 && <Sparkles className="text-[#A47B61]" size={25} />}
                </div>

                <h3 className="mt-8 text-xl font-bold text-[#25312B]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#858C85]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.2em] text-[#A47B61]">
              THE FLATMATE EXPERIENCE
            </p>
            <h2 className="mt-4 text-4xl font-bold text-[#20382F] sm:text-5xl">
              Happier homes start here.
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#858C85]">
              A better way to organize everyday shared living.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {testimonials.map((item) => (
              <div
                key={item.name}
                className="rounded-[22px] border border-[#EAE5DC] bg-[#FBFAF7] p-7 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex gap-1 text-[#C88768]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>

                <p className="mt-6 min-h-[100px] text-sm leading-7 text-[#626D65]">
                  "{item.quote}"
                </p>

                <div className="mt-6 flex items-center gap-3 border-t border-[#EAE5DC] pt-5">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-[#39483F] ${item.bg}`}>
                    {item.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#25312B]">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-[#929A92]">
                      {item.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-5 text-center text-xs text-[#9A9F97]">
            Sample testimonial content — replace with real user feedback.
          </p>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-20 sm:px-8 lg:px-10 lg:pb-28">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-[#20382F] px-6 py-16 text-center sm:px-12 sm:py-20">

          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -right-10 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-[#E7E9DD]">
              <Sparkles size={14} />
              A BETTER WAY TO SHARE A HOME
            </span>

            <h2 className="mt-7 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Make shared living feel like home.
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
              Get your flatmates together, simplify everyday tasks
              and enjoy a more organized home.
            </p>

            <Link
              href="/"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#F4F1E9] px-8 py-4 text-sm font-bold text-[#20382F] transition hover:-translate-y-1 hover:bg-white"
            >
              Create Your Household
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#E8E2D8] bg-[#F4F1E9] px-5 pb-8 pt-14 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">

          <div className="max-w-sm">
            <Link
              href="/"
              className="text-3xl font-bold tracking-tight text-[#20382F]"
            >
              FlatMate<span className="text-[#C88768]">.</span>
            </Link>

            <p className="mt-5 text-sm leading-7 text-[#747D75]">
              Bringing people together through simpler, smarter
              and more organized shared living.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 text-xs font-bold tracking-widest text-[#A47B61]">
              SHARED LIVING, SIMPLIFIED
            </div>
          </div>

          <div>
            <h4 className="font-bold text-[#25312B]">Explore</h4>
            <div className="mt-5 flex flex-col gap-4 text-sm text-[#747D75]">
              <Link href="#features" className="hover:text-[#20382F]">Features</Link>
              <Link href="#how-it-works" className="hover:text-[#20382F]">How It Works</Link>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-[#25312B]">Our Platform</h4>
            <div className="mt-5 flex flex-col gap-4 text-sm text-[#747D75]">
              <Link href="#features" className="hover:text-[#20382F]">Expenses</Link>
              <Link href="#features" className="hover:text-[#20382F]">Chores</Link>
              <Link href="#features" className="hover:text-[#20382F]">Groceries</Link>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-[#25312B]">Account</h4>
            <div className="mt-5 flex flex-col gap-4 text-sm text-[#747D75]">
              <Link href="/" className="hover:text-[#20382F]">Login</Link>
              <Link href="/" className="hover:text-[#20382F]">Sign Up</Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-14 flex max-w-7xl flex-col justify-between gap-3 border-t border-[#DED9CE] pt-7 text-xs text-[#8A928A] sm:flex-row">
          <p>© 2026 FlatMate. All rights reserved.</p>
          <p>Made for better shared living.</p>
        </div>
      </footer>
    </main>
  );
}
