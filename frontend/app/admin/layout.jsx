
"use client";

import { useState } from "react";
import { Menu, Bell } from "lucide-react";
import AdminSidebar from "./sidepannel/sidebar";


export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F6F8F6]">

      {/* FIXED SIDEBAR */}
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* RIGHT SIDE CONTENT */}
      <div className="min-h-screen lg:ml-64">

        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-5 md:px-8 py-4 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-600 hover:text-[#176B50]"
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-xl font-bold text-[#1F2937]">
                FlatMate Admin
              </h2>

              <p className="text-xs text-gray-500 mt-1">
                Platform Administration
              </p>
            </div>

          </div>

          <div className="flex items-center gap-3">

            <button className="p-2.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600">
              <Bell size={19} />
            </button>

            <div className="hidden sm:flex items-center gap-2 border-l pl-4 border-gray-200">

              <div className="w-9 h-9 rounded-full bg-[#DDF2E7] text-[#176B50] flex items-center justify-center font-bold">
                A
              </div>

              <span className="text-sm font-semibold text-gray-700">
                Admin
              </span>

            </div>

          </div>

        </header>

        {/* DASHBOARD / CHILDREN */}
        <div className="w-full">
          {children}
        </div>

      </div>
    </div>
  );
}
