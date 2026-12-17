
"use client";

import Link from "next/link";
import {
  Wallet,
  ArrowLeftRight,
  ClipboardCheck,
  ShoppingCart,
  Users,
  Bell,
  ShieldCheck,
  Home,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Receipt,
  CalendarCheck,
} from "lucide-react";

const features = [
  {
    icon: Wallet,
    title: "Smart Expense Splitting",
    description:
      "No more awkward money conversations. Add expenses, split bills equally or by custom amounts, and track everyone's share.",
    color: "bg-emerald-100 text-emerald-700",
    tag: "MONEY MANAGEMENT",
  },
  {
    icon: ArrowLeftRight,
    title: "Easy Settlements",
    description:
      "Know exactly who owes whom. Simplify multiple debts and settle payments with transparent payment tracking.",
    color: "bg-amber-100 text-amber-700",
    tag: "QUICK PAYMENTS",
  },
  {
    icon: ClipboardCheck,
    title: "Chore Management",
    description:
      "Keep your home organized. Assign chores, set schedules, track completed tasks and share responsibilities fairly.",
    color: "bg-blue-100 text-blue-700",
    tag: "DAILY ROUTINES",
  },
  {
    icon: ShoppingCart,
    title: "Shared Grocery List",
    description:
      "Never forget household essentials. Maintain a shared shopping list and let everyone stay updated on what is needed.",
    color: "bg-purple-100 text-purple-700",
    tag: "SMART SHOPPING",
  },
  {
    icon: Users,
    title: "Household Management",
    description:
      "Create your household, invite roommates using a unique house code and manage all your members in one place.",
    color: "bg-pink-100 text-pink-700",
    tag: "TEAMWORK",
  },
  {
    icon: Bell,
    title: "Real-time Notifications",
    description:
      "Stay in the loop with instant updates about expenses, settlements, chore assignments and household activities.",
    color: "bg-orange-100 text-orange-700",
    tag: "STAY UPDATED",
  },
];

const benefits = [
  "Transparent expense tracking",
  "Fair bill splitting",
  "Organized household chores",
  "Better roommate coordination",
  "Easy payment settlements",
  "Everything in one place",
];

export default function FeaturesPage() {
  return (
    <main className="min-h-screen bg-[#F6F8F6] text-[#1F2937] overflow-hidden">

      {/* HERO */}
      <section className="relative px-5 pt-20 pb-20 md:pt-28 md:pb-28">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#DDF2E7] rounded-full blur-3xl opacity-70" />
        <div className="absolute bottom-0 -left-20 w-72 h-72 bg-[#E9B95B]/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto grid lg:grid-cols-2 gap-14 items-center">

          <div>
            <div className="inline-flex items-center gap-2 bg-[#DDF2E7] text-[#176B50] px-4 py-2 rounded-full text-sm font-semibold mb-7">
              <Sparkles size={16} />
              EVERYTHING YOUR HOME NEEDS
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
              Shared living,
              <span className="block text-[#176B50]">
                made simpler.
              </span>
            </h1>

            <p className="mt-6 text-gray-600 text-lg leading-8 max-w-xl">
              Managing a shared home shouldn't be complicated.
              From splitting expenses to managing daily chores,
              FlatMate brings everything together in one simple place.
            </p>

            <div className="flex flex-wrap gap-4 mt-9">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 bg-[#176B50] hover:bg-[#12563F] text-white px-7 py-4 rounded-xl font-semibold transition shadow-lg shadow-green-900/10"
              >
                Get Started <ArrowRight size={18} />
              </Link>

              <a
                href="#all-features"
                className="inline-flex items-center gap-2 border border-gray-300 hover:border-[#176B50] text-gray-700 px-7 py-4 rounded-xl font-semibold transition"
              >
                Explore Features
              </a>
            </div>

            <div className="flex items-center gap-3 mt-9 text-sm text-gray-500">
              <ShieldCheck className="text-[#176B50]" size={20} />
              One home. One platform. Better living.
            </div>
          </div>

          {/* HERO PREVIEW */}
          <div className="relative">
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border border-gray-100 rotate-1 hover:rotate-0 transition duration-500">

              <div className="flex justify-between items-center mb-8">
                <div>
                  <p className="text-sm text-gray-500">Your household</p>
                  <h3 className="text-xl font-bold mt-1">Happy Home 🏡</h3>
                </div>
                <div className="bg-[#DDF2E7] p-3 rounded-xl text-[#176B50]">
                  <Home size={24} />
                </div>
              </div>

              <div className="bg-[#176B50] rounded-2xl p-6 text-white mb-5">
                <p className="text-sm text-green-100">Total household expenses</p>
                <h2 className="text-3xl font-bold mt-2">₹12,500</h2>
                <div className="flex items-center gap-2 mt-4 text-sm text-green-100">
                  <TrendingUp size={16} />
                  Stay on top of shared spending
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-5">
                <div className="bg-[#F6F8F6] rounded-xl p-4">
                  <Wallet className="text-[#176B50] mb-3" size={22} />
                  <p className="text-xs text-gray-500">Expenses</p>
                  <p className="font-bold mt-1">Track bills</p>
                </div>

                <div className="bg-[#F6F8F6] rounded-xl p-4">
                  <ClipboardCheck className="text-blue-600 mb-3" size={22} />
                  <p className="text-xs text-gray-500">Chores</p>
                  <p className="font-bold mt-1">Stay organized</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-100 p-2 rounded-lg">
                    <Receipt className="text-[#176B50]" size={19} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">Expense tracking</p>
                    <p className="text-xs text-gray-500">All bills in one place</p>
                  </div>
                  <CheckCircle2 className="text-[#176B50]" size={19} />
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-amber-100 p-2 rounded-lg">
                    <CalendarCheck className="text-amber-700" size={19} />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">Household tasks</p>
                    <p className="text-xs text-gray-500">Share responsibilities</p>
                  </div>
                  <CheckCircle2 className="text-[#176B50]" size={19} />
                </div>
              </div>

            </div>

            <div className="absolute -bottom-6 -left-6 bg-white shadow-lg rounded-2xl p-4 hidden md:flex items-center gap-3">
              <div className="bg-[#DDF2E7] p-3 rounded-xl">
                <Users className="text-[#176B50]" />
              </div>
              <div>
                <p className="font-bold text-sm">Better Together</p>
                <p className="text-xs text-gray-500">Manage your home</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="all-features" className="py-20 md:py-24 px-5 bg-white">
        <div className="max-w-7xl mx-auto">

          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[#176B50] font-bold text-sm tracking-widest">
              WHAT FLATMATE OFFERS
            </span>

            <h2 className="text-3xl md:text-5xl font-bold mt-4">
              Everything under
              <span className="text-[#176B50]"> one roof.</span>
            </h2>

            <p className="text-gray-500 mt-5 leading-7">
              All the tools you need to make shared living organized,
              transparent and stress-free.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={index}
                  className="group bg-[#F6F8F6] border border-gray-100 rounded-2xl p-7 hover:bg-white hover:border-[#176B50]/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex justify-between items-center mb-7">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${feature.color}`}>
                      <Icon size={27} />
                    </div>
                    <span className="text-[10px] tracking-wider font-bold text-gray-400">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold mb-3 group-hover:text-[#176B50] transition">
                    {feature.title}
                  </h3>

                  <p className="text-gray-500 leading-7 text-sm">
                    {feature.description}
                  </p>

                  <div className="mt-7 flex items-center text-[#176B50] text-sm font-semibold gap-2">
                    Built for better living
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="py-20 px-5">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-14 items-center">

          <div>
            <span className="text-[#176B50] font-bold text-sm tracking-widest">
              WHY CHOOSE FLATMATE
            </span>

            <h2 className="text-3xl md:text-5xl font-bold mt-4 leading-tight">
              Less confusion.
              <span className="block text-[#176B50]">
                More harmony.
              </span>
            </h2>

            <p className="text-gray-500 mt-6 leading-8">
              Shared living comes with shared responsibilities.
              FlatMate helps roommates stay connected, manage
              expenses fairly and keep everyday life organized.
            </p>

            <Link
              href="/signup"
              className="inline-flex items-center gap-2 mt-8 bg-[#176B50] hover:bg-[#12563F] text-white px-7 py-4 rounded-xl font-semibold transition"
            >
              Start Your Household <ArrowRight size={18} />
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-7 md:p-10 shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold mb-7">
              A better way to live together
            </h3>

            <div className="space-y-5">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-[#DDF2E7] rounded-full flex items-center justify-center shrink-0">
                    <CheckCircle2 size={19} className="text-[#176B50]" />
                  </div>
                  <p className="font-medium text-gray-700">{benefit}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20">
        <div className="max-w-7xl mx-auto bg-[#176B50] rounded-3xl p-9 md:p-16 text-center relative overflow-hidden">

          <div className="absolute w-72 h-72 bg-white/5 rounded-full -top-32 -right-20" />
          <div className="absolute w-72 h-72 bg-white/5 rounded-full -bottom-40 -left-20" />

          <div className="relative">
            <Sparkles className="text-[#E9B95B] mx-auto mb-5" size={32} />

            <h2 className="text-3xl md:text-5xl font-bold text-white">
              Ready to simplify
              <br className="hidden sm:block" /> shared living?
            </h2>

            <p className="text-green-100 mt-5 max-w-xl mx-auto leading-7">
              Bring your roommates together and make managing
              your home easier than ever.
            </p>

            <Link
              href="/signup"
              className="inline-flex items-center gap-2 bg-white text-[#176B50] hover:bg-[#DDF2E7] px-8 py-4 rounded-xl font-bold mt-9 transition"
            >
              Get Started for Free <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
