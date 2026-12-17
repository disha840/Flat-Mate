

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  House,
  Settings,
  X,
} from "lucide-react";

const navLinks = [
  {
    name: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Users",
    href: "/admin/users",
    icon: Users,
  },
  {
    name: "Households",
    href: "/admin/households",
    icon: House,
  },
  // {
  //   name: "Settings",
  //   href: "/admin/settings",
  //   icon: Settings,
  // },
];

export default function AdminSidebar({ sidebarOpen, setSidebarOpen }) {
  const pathname = usePathname();

  return (
    <>
      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 top-[76px] bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed top-[76px] left-0 z-20 h-[calc(100vh-76px)] w-64
        bg-[#176B50] text-white flex flex-col
        overflow-y-auto transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* LOGO */}
        <div className="px-6 py-7 border-b border-white/15 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-wide">
              FlatMate
            </h1>

            <p className="text-xs text-green-100 mt-1 tracking-widest">
              ADMIN PANEL
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* ADMIN PROFILE */}
        <div className="mx-4 mt-6 p-4 rounded-xl bg-white/10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#DDF2E7] text-[#176B50] flex items-center justify-center font-bold text-lg">
            A
          </div>

          <div>
            <p className="font-semibold text-sm">Super Admin</p>
            <p className="text-xs text-green-100">
              Platform Administrator
            </p>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="px-4 mt-8 flex-1">
          <p className="text-xs text-green-200 uppercase tracking-widest px-3 mb-3">
            Main Menu
          </p>

          <div className="space-y-2">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg
                    text-sm font-medium transition ${
                      active
                        ? "bg-white text-[#176B50] shadow-sm"
                        : "text-green-50 hover:bg-white/10"
                    }`}
                >
                  <Icon size={19} />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* FOOTER */}
        <div className="p-4 border-t border-white/15">
          <p className="text-xs text-green-100 text-center">
            SHARED LIVING, SIMPLIFIED
          </p>
        </div>
      </aside>
    </>
  );
}
