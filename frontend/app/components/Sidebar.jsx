
import Link from "next/link";
import {
  LayoutDashboard,
  Receipt,
  Wallet,
  CheckSquare,
  ShoppingBasket,
  Users,
  Settings,
  HelpCircle,
} from "lucide-react";

const menuItems = [
  {
    title: "OVERVIEW",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "HOUSEHOLD",
    items: [
      { name: "Expenses", href: "/expenses", icon: Receipt },
      { name: "Balances", href: "/balances", icon: Wallet },
      { name: "Chores", href: "/chores", icon: CheckSquare },
      { name: "Groceries", href: "/groceries", icon: ShoppingBasket },
      { name: "Members", href: "/household", icon: Users },
    ],
  },
  {
    title: "PREFERENCES",
    items: [
      { name: "Settings", href: "/settings", icon: Settings },
      { name: "Help & Support", href: "/help", icon: HelpCircle },
    ],
  },
];

export default function Sidebar() {
  return (
    <aside className="hidden md:flex w-64 min-h-[calc(100vh-72px)] flex-col border-r border-[#DDF2E7] bg-white px-4 py-6">
      {/* Household Info */}
      <div className="mb-8 rounded-xl bg-[#F0F8F3] p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
          Your Household
        </p>
        <h3 className="mt-2 font-semibold text-[#176B50]">
          Green Valley Home
        </h3>
        <p className="mt-1 text-xs text-gray-500">
          4 members
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-7">
        {menuItems.map((section) => (
          <div key={section.title}>
            <p className="mb-3 px-3 text-[11px] font-semibold tracking-wider text-gray-400">
              {section.title}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.name === "Dashboard";

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#DDF2E7] text-[#176B50]"
                        : "text-gray-600 hover:bg-[#F6F8F6] hover:text-[#176B50]"
                    }`}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Card */}
      <div className="mt-8 rounded-xl bg-[#176B50] p-4 text-white">
        <p className="text-sm font-semibold">Living together, better.</p>
        <p className="mt-2 text-xs leading-5 text-white/80">
          Keep your household organized and stay on top of shared tasks.
        </p>
      </div>
    </aside>
  );
}
