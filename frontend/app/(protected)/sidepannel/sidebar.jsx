
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  CheckSquare,
  Users,
  Bell,
  LogOut,
  Home,
} from "lucide-react";

import { useHousehold } from "../../context/householdContext";

const navLinks = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Expenses", href: "/expenses", icon: Wallet },
  { name: "Balances", href: "/balances", icon: ArrowLeftRight },
  { name: "Chores", href: "/chores", icon: CheckSquare },
  { name: "Members", href: "/members", icon: Users },
  { name: "Notifications", href: "/notification", icon: Bell },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const { exitHousehold } = useHousehold();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleExitHousehold = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await exitHousehold();

      if (result.success) {
        router.replace("/households");
      } else {
        setError(result.message || "Unable to exit household");
      }
    } catch (error) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="flex h-full w-full shrink-0 flex-col overflow-hidden border-r border-[#D8E6DC] bg-[#EAF2EC] p-5">

      {/* Brand */}
      <div className="mb-12 px-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#176B50] shadow-md shadow-[#176B50]/20">
            <Home
              size={21}
              className="text-white"
              strokeWidth={2.5}
            />
          </div>

          <div>
            <h1 className="text-[23px] font-extrabold tracking-tight text-[#1F2937]">
              FlatMate<span className="text-[#176B50]">.</span>
            </h1>

            <p className="text-[9px] font-bold uppercase tracking-[2px] text-[#718477]">
              Shared Living
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Heading */}
      <div className="mb-4 px-3">
        <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#718477]">
          Main Menu
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        {navLinks.map((link) => {
          const active =
            pathname === link.href ||
            pathname.startsWith(`${link.href}/`);

          const Icon = link.icon;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`group relative flex items-center gap-3.5 rounded-xl px-4 py-3.5 text-sm transition-all duration-200 ${
                active
                  ? "bg-[#D1E8D9] font-bold text-[#176B50] shadow-sm shadow-[#176B50]/10"
                  : "font-semibold text-[#52665A] hover:bg-[#DFECE3] hover:text-[#176B50]"
              }`}
            >
              <Icon
                size={19}
                strokeWidth={active ? 2.4 : 2}
                className={`shrink-0 transition-colors ${
                  active
                    ? "text-[#176B50]"
                    : "text-[#7B9282] group-hover:text-[#176B50]"
                }`}
              />

              <span>{link.name}</span>

              {active && (
                <span className="ml-auto h-2 w-2 rounded-full bg-[#176B50]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="mt-8 border-t border-[#D8E6DC] pt-5">

        {error && (
          <p className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        <button
          onClick={handleExitHousehold}
          disabled={loading}
          className="group flex w-full items-center gap-3 rounded-xl border border-[#F0D8D3] bg-[#FFF5F2] px-4 py-3.5 text-sm font-bold text-[#A65C50] transition-all duration-200 hover:border-[#E8C2B9] hover:bg-[#FCEAE6] hover:text-[#873F36] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut
            size={19}
            strokeWidth={2}
            className="transition-transform group-hover:-translate-x-1"
          />

          {loading ? "Exiting..." : "Exit Household"}
        </button>

        <p className="mt-5 text-center text-[10px] font-semibold tracking-wide text-[#829387]">
          © 2026 FlatMate
        </p>
      </div>
    </aside>
  );
}
