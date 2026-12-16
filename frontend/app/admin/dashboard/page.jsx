
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/axios/api";

import {
  Users,
  House,
  UserCheck,
  UserX,
  Building2,
  Activity,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentDate, setCurrentDate] = useState("");

  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    totalHouseholds: 0,
    activeHouseholds: 0,
    archivedHouseholds: 0,
  });

  const [recentUsers, setRecentUsers] = useState([]);
  const [recentHouseholds, setRecentHouseholds] = useState([]);

  useEffect(() => {
    setCurrentDate(
      new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );

    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        usersRes,
        householdsRes,
        activeHousesRes,
        archivedHousesRes,
      ] = await Promise.all([
        api.get("/admin-user/all-users"),
        api.get("/households/get-all-house?limit=10&page=1"),
        api.get("/households/search-house?status=active"),
        api.get("/households/search-house?status=archived"),
      ]);

      const users = usersRes.data.users || [];
      const households = householdsRes.data.households || [];

      setStats({
        totalUsers: usersRes.data.totalUsers || users.length,

        activeUsers: users.filter(
          (user) => user.accountStatus === "active"
        ).length,

        suspendedUsers: users.filter(
          (user) => user.accountStatus === "suspended"
        ).length,

        totalHouseholds: householdsRes.data.total || 0,

        activeHouseholds: activeHousesRes.data.count || 0,

        archivedHouseholds: archivedHousesRes.data.count || 0,
      });

      setRecentUsers(users.slice(0, 5));
      setRecentHouseholds(households.slice(0, 5));
    } catch (err) {
      console.error("Dashboard Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
      description: "Registered users",
    },
    {
      title: "Active Users",
      value: stats.activeUsers,
      icon: UserCheck,
      color: "bg-green-50 text-green-600",
      description: "Active accounts",
    },
    {
      title: "Suspended Users",
      value: stats.suspendedUsers,
      icon: UserX,
      color: "bg-red-50 text-red-600",
      description: "Suspended accounts",
    },
    {
      title: "Total Households",
      value: stats.totalHouseholds,
      icon: House,
      color: "bg-purple-50 text-purple-600",
      description: "Created households",
    },
    {
      title: "Active Households",
      value: stats.activeHouseholds,
      icon: Building2,
      color: "bg-emerald-50 text-emerald-600",
      description: "Currently active",
    },
    {
      title: "Archived Households",
      value: stats.archivedHouseholds,
      icon: Activity,
      color: "bg-amber-50 text-amber-600",
      description: "Archived households",
    },
  ];

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="p-5 md:p-8 max-w-[1500px] mx-auto">

      {/* PAGE INTRO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">
            Overview
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Monitor your platform performance and activity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <p className="text-sm text-gray-500">
            {currentDate}
          </p>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="p-2.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600"
            title="Refresh dashboard"
          >
            <Activity size={19} />
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center justify-between">
          <p className="text-sm">{error}</p>

          <button
            onClick={fetchDashboardData}
            className="text-sm font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}
                >
                  <Icon size={23} />
                </div>

                <ArrowUpRight size={19} className="text-gray-400" />
              </div>

              <div className="mt-5">
                <p className="text-sm text-gray-500 font-medium">
                  {card.title}
                </p>

                <h3 className="text-3xl font-bold text-[#1F2937] mt-2">
                  {loading ? (
                    <span className="inline-block w-12 h-8 bg-gray-100 rounded animate-pulse" />
                  ) : (
                    card.value.toLocaleString("en-IN")
                  )}
                </h3>

                <p className="text-xs text-gray-400 mt-2">
                  {card.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* RECENT DATA */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* RECENT USERS */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-5 flex items-center justify-between border-b border-gray-100">
            <div>
              <h3 className="font-bold text-[#1F2937]">
                Recent Users
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                Recently registered members
              </p>
            </div>

            <Link
              href="/admin/users"
              className="text-sm font-semibold text-[#176B50] hover:underline flex items-center gap-1"
            >
              View All <ChevronRight size={16} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-xs text-gray-500 font-semibold">
                    USER
                  </th>

                  <th className="px-5 py-3 text-xs text-gray-500 font-semibold">
                    STATUS
                  </th>

                  <th className="px-5 py-3 text-xs text-gray-500 font-semibold">
                    JOINED
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan="3"
                      className="p-6 text-center text-sm text-gray-400"
                    >
                      Loading users...
                    </td>
                  </tr>
                ) : recentUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan="3"
                      className="p-6 text-center text-sm text-gray-400"
                    >
                      No users found
                    </td>
                  </tr>
                ) : (
                  recentUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-800">
                          {user.name}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {user.email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            user.accountStatus === "active"
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {user.accountStatus}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-xs text-gray-500 whitespace-nowrap">
                        {formatDate(user.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* RECENT HOUSEHOLDS */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-5 flex items-center justify-between border-b border-gray-100">
            <div>
              <h3 className="font-bold text-[#1F2937]">
                Recent Households
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                Recently created households
              </p>
            </div>

            <Link
              href="/admin/households"
              className="text-sm font-semibold text-[#176B50] hover:underline flex items-center gap-1"
            >
              View All <ChevronRight size={16} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-xs text-gray-500 font-semibold">
                    HOUSEHOLD
                  </th>

                  <th className="px-5 py-3 text-xs text-gray-500 font-semibold">
                    OWNER
                  </th>

                  <th className="px-5 py-3 text-xs text-gray-500 font-semibold">
                    STATUS
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan="3"
                      className="p-6 text-center text-sm text-gray-400"
                    >
                      Loading households...
                    </td>
                  </tr>
                ) : recentHouseholds.length === 0 ? (
                  <tr>
                    <td
                      colSpan="3"
                      className="p-6 text-center text-sm text-gray-400"
                    >
                      No households found
                    </td>
                  </tr>
                ) : (
                  recentHouseholds.map((house) => (
                    <tr key={house._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-800">
                          {house.name}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {house.houseCode}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-700">
                          {house.owner?.name || "N/A"}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {house.owner?.email || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            house.status === "active"
                              ? "bg-green-50 text-green-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {house.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* FOOTER */}
      <div className="mt-8 text-center text-xs text-gray-400">
         FlatMate. All rights reserved.
      </div>
    </div>
  );
}
