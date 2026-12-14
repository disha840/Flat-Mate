

"use client";

import Link from "next/link";
import Login from "../components/log-in";
import Register from "../components/register";
import { useState, useEffect } from "react";
import { useAuth } from "../context/authcontext";
import { useRouter } from "next/navigation";
import axios from "axios";
import socket from "../lib/socket";

export default function Navbar() {
  const [showlogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Notification states
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const { user, logout, authLoading } = useAuth();
  const router = useRouter();

  // Fetch notifications from database
  const fetchNotifications = async () => {
    try {
      setNotificationLoading(true);

      const response = await axios.get(
        "http://localhost:4000/notification/get-notifications",
        { withCredentials: true }
      );

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);

    } catch (error) {
      console.error("Fetch notifications:", error);
    } finally {
      setNotificationLoading(false);
    }
  };

  // Socket connection and real-time notifications
  useEffect(() => {
    if (authLoading || !user) {
      socket.disconnect();
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    // Fetch old notifications
    fetchNotifications();

    // Listen for new notifications
    const handleNewNotification = (notification) => {
      setNotifications((prev) => {
        // Avoid duplicate notifications
        if (prev.some((item) => item._id === notification._id)) {
          return prev;
        }

        return [notification, ...prev].slice(0, 50);
      });

      setUnreadCount((prev) => prev + 1);
    };

    socket.on("newNotification", handleNewNotification);

    // Connect socket
    socket.connect();

    return () => {
      socket.off("newNotification", handleNewNotification);
      socket.disconnect();
    };

  }, [user, authLoading]);

  // Mark notification as read
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await axios.patch(
          `http://localhost:4000/notification/${notification._id}/read`,
          {},
          { withCredentials: true }
        );

        setNotifications((prev) =>
          prev.map((item) =>
            item._id === notification._id
              ? { ...item, isRead: true }
              : item
          )
        );

        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      setShowNotifications(false);

      if (notification.link) {
        router.push(notification.link);
      }

    } catch (error) {
      console.error("Mark notification read:", error);
    }
  };

  const handleLogout = async () => {
    await logout();

    socket.disconnect();

    setShowProfileMenu(false);
    setShowNotifications(false);

    router.replace("/");
  };

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-[#DDF2E7] bg-white/95 backdrop-blur-md">

        <div className="mx-auto flex h-[78px] max-w-7xl items-center justify-between px-6 lg:px-10">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#176B50] shadow-md shadow-[#176B50]/20">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <path d="m3 10 9-7 9 7" />
                <path d="M5 9v12h14V9" />
                <path d="M9 21v-7h6v7" />
              </svg>

            </div>

            <div>
              <h1 className="text-[23px] font-extrabold tracking-tight text-[#176B50]">
                FlatMate<span className="text-[#E9B95B]">.</span>
              </h1>

              <p className="-mt-1 text-[9px] font-semibold tracking-[2px] text-gray-400">
                SHARED LIVING, SIMPLIFIED
              </p>
            </div>

          </Link>

          {/* Navigation Links */}
          <div className="hidden items-center gap-10 md:flex">

            <Link
              href="/#features"
              className="text-sm font-medium text-gray-600 transition hover:text-[#176B50]"
            >
              Features
            </Link>

            <Link
              href="/#how-it-works"
              className="text-sm font-medium text-gray-600 transition hover:text-[#176B50]"
            >
              How it works
            </Link>

            <Link
              href="/#about"
              className="text-sm font-medium text-gray-600 transition hover:text-[#176B50]"
            >
              About
            </Link>

          </div>

          {/* Action Buttons */}
          <div className="hidden items-center gap-3 md:flex">

            {authLoading ? (

              <div className="h-10 w-24 animate-pulse rounded-xl bg-[#DDF2E7]" />

            ) : user ? (

              <>

                {/* Household Button */}
                <button
                  onClick={() => router.push("/households")}
                  className="rounded-xl bg-[#176B50] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#176B50]/20 transition hover:-translate-y-0.5 hover:bg-[#12563F]"
                >
                  Household
                </button>

                {/* Notification Dropdown */}
                <div className="relative">

                  <button
                    onClick={() => {
                      setShowNotifications(!showNotifications);
                      setShowProfileMenu(false);
                    }}
                    className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#DDF2E7] text-[#176B50] transition hover:bg-[#DDF2E7]"
                    aria-label="Notifications"
                  >

                    {/* Bell Icon */}
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6"
                    >
                      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                      <path d="M10 21h4" />
                    </svg>

                    {/* Unread Count */}
                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}

                  </button>

                  {/* Notification Panel */}
                  {showNotifications && (

                    <div className="absolute right-0 top-full mt-3 w-[340px] max-w-[calc(100vw-32px)] overflow-hidden rounded-xl border border-[#DDF2E7] bg-white shadow-xl sm:w-[380px]">

                      {/* Header */}
                      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4">

                        <div>
                          <h3 className="font-bold text-gray-800">
                            Notifications
                          </h3>

                          <p className="text-xs text-gray-500">
                            {unreadCount} unread notifications
                          </p>
                        </div>

                        <button
                          onClick={() => setShowNotifications(false)}
                          className="text-xl text-gray-400 hover:text-gray-700"
                        >
                          &times;
                        </button>

                      </div>

                      {/* Notification List */}
                      <div className="max-h-[380px] overflow-y-auto">

                        {notificationLoading ? (

                          <div className="p-8 text-center text-sm text-gray-500">
                            Loading notifications...
                          </div>

                        ) : notifications.length === 0 ? (

                          <div className="p-8 text-center">

                            <div className="text-3xl">🔔</div>

                            <p className="mt-2 font-medium text-gray-700">
                              No notifications yet
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              You are all caught up!
                            </p>

                          </div>

                        ) : (

                          notifications.map((notification) => (

                            <button
                              key={notification._id}
                              onClick={() =>
                                handleNotificationClick(notification)
                              }
                              className={`flex w-full items-start gap-3 border-b border-gray-100 p-4 text-left transition hover:bg-[#F6F8F6] ${
                                !notification.isRead
                                  ? "bg-green-50/60"
                                  : "bg-white"
                              }`}
                            >

                              {/* Notification Icon */}
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DDF2E7] text-lg">

                                {notification.type === "settlement_received"
                                  ? "💰"
                                  : notification.type === "settlement_accepted"
                                  ? "✅"
                                  : notification.type === "settlement_rejected"
                                  ? "❌"
                                  : notification.type === "expense_added"
                                  ? "🧾"
                                  : notification.type === "chore_assigned"
                                  ? "🧹"
                                  : notification.type === "chore_overdue"
                                  ? "⏰"
                                  : notification.type === "member_joined"
                                  ? "👤"
                                  : "🔔"}

                              </div>

                              {/* Message */}
                              <div className="min-w-0 flex-1">

                                <p className="text-sm leading-5 text-gray-700">
                                  {notification.message}
                                </p>

                                <p className="mt-1 text-xs text-gray-400">
                                  {new Date(
                                    notification.createdAt
                                  ).toLocaleString()}
                                </p>

                              </div>

                              {/* Unread Dot */}
                              {!notification.isRead && (
                                <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#176B50]" />
                              )}

                            </button>

                          ))

                        )}

                      </div>

                      {/* Footer */}
                      <div className="border-t border-gray-100 p-3 text-center">

                        <button
                          onClick={() => {
                            setShowNotifications(false);
                            router.push("/notification");
                          }}
                          className="text-sm font-semibold text-[#176B50] hover:underline"
                        >
                          View all notifications
                        </button>

                      </div>

                    </div>

                  )}

                </div>

                {/* Profile Dropdown */}
                <div className="relative">

                  <button
                    onClick={() => {
                      setShowProfileMenu(!showProfileMenu);
                      setShowNotifications(false);
                    }}
                    className="flex items-center gap-2 rounded-xl border border-[#DDF2E7] px-4 py-2.5 text-sm font-semibold text-[#176B50] transition hover:bg-[#DDF2E7]"
                  >

                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#176B50] text-white">
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </div>

                    <span>{user.name || "My Account"}</span>

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className={`h-4 w-4 transition-transform ${
                        showProfileMenu ? "rotate-180" : ""
                      }`}
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>

                  </button>

                  {showProfileMenu && (

                    <div className="absolute right-0 top-full mt-3 w-52 overflow-hidden rounded-xl border border-[#DDF2E7] bg-white p-2 shadow-xl">

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          router.push("/profile");
                        }}
                        className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-[#DDF2E7] hover:text-[#176B50]"
                      >
                        <span>👤</span>
                        My Profile
                      </button>

                      <div className="my-1 border-t border-gray-100" />

                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                      >
                        <span>↪</span>
                        Logout
                      </button>

                    </div>

                  )}

                </div>

              </>

            ) : (

              <>
                <button
                  onClick={() => {
                    setShowLogin(true);
                    setShowRegister(false);
                  }}
                  className="rounded-xl px-5 py-2.5 text-sm font-semibold text-[#176B50] transition hover:bg-[#DDF2E7]"
                >
                  Log in
                </button>

                <button
                  onClick={() => {
                    setShowRegister(true);
                    setShowLogin(false);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-[#176B50] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#176B50]/20 transition hover:-translate-y-0.5 hover:bg-[#12563F] hover:shadow-lg"
                >
                  Get Started

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-4 w-4"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>

                </button>
              </>

            )}

          </div>

          {/* Mobile Menu */}
          <button
            className="rounded-xl bg-[#DDF2E7] p-2.5 text-[#176B50] md:hidden"
            aria-label="Menu"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-6 w-6"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

        </div>
      </nav>

      {/* Login Modal */}
      {showlogin && (
        <Login onClose={() => setShowLogin(false)} />
      )}

      {/* Register Modal */}
      {showRegister && (
        <Register onClose={() => setShowRegister(false)} />
      )}

    </>
  );
}
