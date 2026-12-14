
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
} from "lucide-react";

import { useHousehold } from "../../context/householdContext";

const navLinks = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Expenses",
    href: "/expenses",
    icon: Wallet,
  },
  {
    name: "Balances",
    href: "/balances",
    icon: ArrowLeftRight,
  },
  {
    name: "Chores",
    href: "/chores",
    icon: CheckSquare,
  },
  {
    name: "Members",
    href: "/members",
    icon: Users,
  },
  {
    name: "Notifications",
    href: "/notification",
    icon: Bell,
  },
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
    <aside className="flex h-full w-full shrink-0 flex-col overflow-hidden border-r border-gray-100 bg-white p-5">

      {/* Logo */}
      <h1 className="mb-10 text-2xl font-bold text-[#176B50]">
        FlatMate
      </h1>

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
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-[#DDF2E7] text-[#176B50]"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Icon size={20} strokeWidth={1.8} />
              {link.name}
            </Link>
          );
        })}
      </nav>

      {/* Exit Household */}
      <div className="mt-auto shrink-0 border-t border-gray-100 pt-5">

        {error && (
          <p className="mb-3 text-xs text-red-500">
            {error}
          </p>
        )}

        <button
          onClick={handleExitHousehold}
          disabled={loading}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut size={20} strokeWidth={1.8} />
          {loading ? "Exiting..." : "Exit Household"}
        </button>

      </div>
    </aside>
  );
}
