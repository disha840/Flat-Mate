
"use client";

import Link from "next/link";
import Login from "../components/log-in";
import Register from "../components/register";
import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../context/authcontext";
import { useHousehold } from "../context/householdContext";
import { useRouter } from "next/navigation";
import api from "@/axios/api";
import socket from "../lib/socket";

import {
  House,
  Bell,
  UserRound,
  LogOut,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
} from "lucide-react";

export default function Navbar() {
  const [showlogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const { user, logout, authLoading } = useAuth();
  const { householdId, currentHousehold } = useHousehold();

  const router = useRouter();
  const requestIdRef = useRef(0);

  const profileRef = useRef(null);
  const notificationRef = useRef(null);

  const selectedHousehold = householdId || currentHousehold;

  const activeHouseholdId =
    selectedHousehold && typeof selectedHousehold === "object"
      ? selectedHousehold._id
      : selectedHousehold;

  // CLOSE DROPDOWNS ON OUTSIDE CLICK
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfileMenu(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, []);

  // FETCH NOTIFICATIONS
  const fetchNotifications = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;

    if (!user || !activeHouseholdId) {
      setNotifications([]);
      setUnreadCount(0);
      setNotificationLoading(false);
      return;
    }

    try {
      setNotificationLoading(true);

      const response = await api.get(
        "/notification/get-notifications"
      );

      if (currentRequestId !== requestIdRef.current) return;

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      if (currentRequestId === requestIdRef.current) {
        console.error("Fetch notifications:", error);
      }
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setNotificationLoading(false);
      }
    }
  }, [user, activeHouseholdId]);

  // HOUSEHOLD CHANGE
  useEffect(() => {
    requestIdRef.current++;

    setNotifications([]);
    setUnreadCount(0);
    setShowNotifications(false);

    if (authLoading || !user || !activeHouseholdId) {
      setNotificationLoading(false);
      return;
    }

    fetchNotifications();
  }, [user, authLoading, activeHouseholdId, fetchNotifications]);

  // SOCKET NOTIFICATIONS
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      socket.disconnect();
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    const handleNewNotification = () => {
      fetchNotifications();
    };

    socket.on("newNotification", handleNewNotification);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("newNotification", handleNewNotification);
    };
  }, [user, authLoading, fetchNotifications]);

  // MARK NOTIFICATION AS READ
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await api.patch(
          `/notification/${notification._id}/read`,
          {}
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
      setShowMobileMenu(false);

      if (notification.link) {
        router.push(notification.link);
      }
    } catch (error) {
      console.error("Mark notification read:", error);
    }
  };

  // LOGOUT
  const handleLogout = async () => {
    try {
      await logout();

      socket.disconnect();

      requestIdRef.current++;
      setNotifications([]);
      setUnreadCount(0);

      setShowProfileMenu(false);
      setShowNotifications(false);
      setShowMobileMenu(false);

      router.replace("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // LOGIN MODAL
  const openLogin = () => {
    setShowLogin(true);
    setShowRegister(false);
    setShowMobileMenu(false);
  };

  // REGISTER MODAL
  const openRegister = () => {
    setShowRegister(true);
    setShowLogin(false);
    setShowMobileMenu(false);
  };

  // NAVIGATION
  const navigate = (path) => {
    setShowMobileMenu(false);
    setShowNotifications(false);
    setShowProfileMenu(false);
    router.push(path);
  };

  // NOTIFICATION ICONS
  const getNotificationIcon = (type) => {
    const icons = {
      settlement_received: "💰",
      settlement_accepted: "✓",
      settlement_rejected: "↩",
      expense_added: "₹",
      chore_assigned: "✓",
      chore_overdue: "⏰",
      member_joined: "👤",
    };

    return icons[type] || "🔔";
  };

  return (
    <>
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-[#355044] bg-[#20382F]/95 backdrop-blur-xl">

        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">

          {/* LOGO */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-3"
            onClick={() => setShowMobileMenu(false)}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C88768] shadow-lg shadow-black/15 transition duration-300 group-hover:rotate-[-5deg] group-hover:bg-[#D99A7B]">
              <House
                size={21}
                strokeWidth={1.8}
                className="text-[#211D19]"
              />
            </div>

            <div>
              <h1 className="text-[23px] font-bold tracking-tight text-[#F5F1E8]">
                FlatMate<span className="text-[#D99A7B]">.</span>
              </h1>

              <p className="-mt-1 text-[9px] font-semibold tracking-[1.8px] text-[#C0CFC5]">
                SHARED LIVING, SIMPLIFIED
              </p>
            </div>
          </Link>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-3 md:flex">

            {authLoading ? (
              <div className="h-10 w-28 animate-pulse rounded-xl bg-[#355044]" />
            ) : user ? (
              <>
                {/* HOUSEHOLD */}
                <button
                  onClick={() => navigate("/households")}
                  className="flex items-center gap-2 rounded-xl border border-[#466052] bg-[#2B453A] px-4 py-2.5 text-[13px] font-semibold text-[#F5F1E8] transition hover:border-[#C88768] hover:bg-[#355044]"
                >
                  <House size={16} className="text-[#D99A7B]" />
                  Household
                </button>

                {/* NOTIFICATIONS */}
                <div className="relative" ref={notificationRef}>
                  <button
                    onClick={() => {
                      setShowNotifications(!showNotifications);
                      setShowProfileMenu(false);
                    }}
                    aria-label="Notifications"
                    className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                      showNotifications
                        ? "border-[#C88768] bg-[#49382F] text-[#F0B99A]"
                        : "border-[#466052] bg-[#2B453A] text-[#E0E9E2] hover:bg-[#355044]"
                    }`}
                  >
                    <Bell size={19} strokeWidth={1.8} />

                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-[#20382F] bg-[#C88768] px-1 text-[9px] font-bold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifications && (
                    <NotificationPanel
                      notifications={notifications}
                      unreadCount={unreadCount}
                      loading={notificationLoading}
                      onClose={() => setShowNotifications(false)}
                      onClick={handleNotificationClick}
                      getIcon={getNotificationIcon}
                      onViewAll={() => navigate("/notification")}
                    />
                  )}
                </div>

                {/* PROFILE */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => {
                      setShowProfileMenu(!showProfileMenu);
                      setShowNotifications(false);
                    }}
                    className="flex items-center gap-2 rounded-xl border border-[#466052] bg-[#2B453A] py-1.5 pl-2 pr-3 transition hover:border-[#C88768] hover:bg-[#355044]"
                  >
                    <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#C88768] text-sm font-bold text-[#211D19]">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name || "Profile"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        user.name?.charAt(0).toUpperCase() || "U"
                      )}
                    </div>

                    <span className="max-w-[110px] truncate text-[13px] font-semibold text-[#F5F1E8]">
                      {user.name || "My Account"}
                    </span>

                    <ChevronDown
                      size={15}
                      className={`text-[#C0CFC5] transition ${
                        showProfileMenu ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {showProfileMenu && (
                    <ProfileMenu
                      user={user}
                      onProfile={() => navigate("/profile")}
                      onLogout={handleLogout}
                    />
                  )}
                </div>
              </>
            ) : (
              <>
                <button
                  onClick={openLogin}
                  className="rounded-xl px-5 py-2.5 text-[13px] font-semibold text-[#E0E9E2] transition hover:bg-[#355044] hover:text-white"
                >
                  Log in
                </button>

                <button
                  onClick={openRegister}
                  className="group flex items-center gap-2 rounded-xl bg-[#C88768] px-5 py-3 text-[13px] font-semibold text-[#211D19] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#D99A7B]"
                >
                  Get Started
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>
              </>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => {
              setShowMobileMenu(!showMobileMenu);
              setShowProfileMenu(false);
              setShowNotifications(false);
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#466052] bg-[#2B453A] text-[#F5F1E8] transition hover:bg-[#355044] md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={showMobileMenu}
          >
            {showMobileMenu ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {/* MOBILE MENU */}
        {showMobileMenu && (
          <div className="border-t border-[#466052] bg-[#20382F] px-5 pb-6 pt-5 shadow-xl md:hidden">

            {authLoading ? (
              <div className="h-10 animate-pulse rounded-xl bg-[#355044]" />
            ) : user ? (
              <div className="space-y-3">

                {/* USER INFO */}
                <div className="flex items-center gap-3 px-2 py-2">
                  <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#C88768] font-bold text-[#211D19]">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt="Profile"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      user.name?.charAt(0).toUpperCase() || "U"
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-bold text-[#F5F1E8]">
                      {user.name || "My Account"}
                    </p>

                    <p className="text-xs text-[#C0CFC5]">
                      Welcome to FlatMate
                    </p>
                  </div>
                </div>

                {/* HOUSEHOLD */}
                <button
                  onClick={() => navigate("/households")}
                  className="flex w-full items-center gap-3 rounded-xl border border-[#466052] bg-[#2B453A] px-4 py-3 text-sm font-semibold text-[#F5F1E8] transition hover:bg-[#355044]"
                >
                  <House size={18} className="text-[#D99A7B]" />
                  My Household
                </button>

                {/* NOTIFICATIONS */}
                <div className="relative" ref={notificationRef}>
                  <button
                    onClick={() => {
                      setShowNotifications(!showNotifications);
                      setShowProfileMenu(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-[#466052] bg-[#2B453A] px-4 py-3 text-sm font-semibold text-[#F5F1E8] transition hover:bg-[#355044]"
                  >
                    <span className="flex items-center gap-3">
                      <Bell size={18} className="text-[#D99A7B]" />
                      Notifications
                    </span>

                    {unreadCount > 0 && (
                      <span className="rounded-full bg-[#C88768] px-2 py-1 text-xs font-bold text-[#211D19]">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifications && (
                    <NotificationPanel
                      notifications={notifications}
                      unreadCount={unreadCount}
                      loading={notificationLoading}
                      onClose={() => setShowNotifications(false)}
                      onClick={handleNotificationClick}
                      getIcon={getNotificationIcon}
                      onViewAll={() => navigate("/notification")}
                      mobile
                    />
                  )}
                </div>

                {/* MY PROFILE */}
                <button
                  onClick={() => navigate("/profile")}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#D0DAD3] transition hover:bg-[#355044] hover:text-[#F5F1E8]"
                >
                  <UserRound size={18} />
                  My Profile
                </button>

                {/* LOGOUT */}
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#E0A092] transition hover:bg-[#49332F]"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <button
                  onClick={openLogin}
                  className="w-full rounded-xl border border-[#466052] bg-[#2B453A] py-3 text-sm font-semibold text-[#F5F1E8] transition hover:bg-[#355044]"
                >
                  Log in
                </button>

                <button
                  onClick={openRegister}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C88768] py-3.5 text-sm font-semibold text-[#211D19] transition hover:bg-[#D99A7B]"
                >
                  Get Started
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        )}
      </nav>
      {/* LOGIN MODAL */}
{showlogin && (
  <Login
    onClose={() => setShowLogin(false)}
    onRegisterClick={() => {
      setShowLogin(false);
      setShowRegister(true);
    }}
  />
)}

{/* REGISTER MODAL */}
{showRegister && (
  <Register
    onClose={() => setShowRegister(false)}
    onLoginClick={() => {
      setShowRegister(false);
      setShowLogin(true);
    }}
  />
)}

     
    </>
  );
}


// NOTIFICATION PANEL
function NotificationPanel({
  notifications,
  unreadCount,
  loading,
  onClose,
  onClick,
  getIcon,
  onViewAll,
  mobile = false,
}) {
  return (
    <div
      className={`${
        mobile
          ? "relative mt-2 w-full"
          : "absolute right-0 top-full mt-3 w-[370px]"
      } overflow-hidden rounded-2xl border border-[#466052] bg-[#294238] shadow-2xl shadow-black/30`}
    >
      <div className="flex items-center justify-between border-b border-[#466052] px-5 py-4">
        <div>
          <h3 className="font-bold text-[#F5F1E8]">
            Notifications
          </h3>

          <p className="mt-1 text-xs text-[#C0CFC5]">
            {unreadCount} unread notifications
          </p>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-[#C0CFC5] transition hover:bg-[#466052] hover:text-white"
          aria-label="Close notifications"
        >
          <X size={18} />
        </button>
      </div>

      <div className="max-h-[360px] overflow-y-auto">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#C0CFC5]">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#493B32]">
              <Bell size={22} className="text-[#D99A7B]" />
            </div>

            <p className="mt-4 text-sm font-semibold text-[#F5F1E8]">
              All caught up!
            </p>

            <p className="mt-1 text-xs text-[#C0CFC5]">
              You don't have any new notifications.
            </p>
          </div>
        ) : (
          notifications.map((notification) => (
            <button
              key={notification._id}
              onClick={() => onClick(notification)}
              className={`flex w-full items-start gap-3 border-b border-[#466052]/60 p-4 text-left transition hover:bg-[#355044] ${
                !notification.isRead ? "bg-[#35483D]" : ""
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#493B32] text-lg text-[#D99A7B]">
                {getIcon(notification.type)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm leading-5 text-[#F0EEE5]">
                  {notification.message}
                </p>

                <p className="mt-1.5 text-[11px] text-[#C0CFC5]">
                  {new Date(notification.createdAt).toLocaleString()}
                </p>
              </div>

              {!notification.isRead && (
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#C88768]" />
              )}
            </button>
          ))
        )}
      </div>

      <div className="border-t border-[#466052] p-3 text-center">
        <button
          onClick={onViewAll}
          className="text-xs font-bold text-[#D99A7B] transition hover:text-[#F0B99A]"
        >
          View all notifications →
        </button>
      </div>
    </div>
  );
}


// PROFILE DROPDOWN
function ProfileMenu({ user, onProfile, onLogout }) {
  return (
    <div className="absolute right-0 top-full mt-3 w-60 overflow-hidden rounded-2xl border border-[#466052] bg-[#294238] p-2 shadow-2xl shadow-black/30">

      {/* USER DETAILS */}
      <div className="border-b border-[#466052] px-3 py-3">
        <p className="truncate text-sm font-bold text-[#F5F1E8]">
          {user.name || "My Account"}
        </p>

        <p className="mt-1 truncate text-xs text-[#C0CFC5]">
          {user.email}
        </p>
      </div>

      {/* MY PROFILE */}
      <button
        onClick={onProfile}
        className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#D0DAD3] transition hover:bg-[#355044] hover:text-[#F5F1E8]"
      >
        <UserRound size={17} />
        My Profile
      </button>

      <div className="my-2 border-t border-[#466052]" />

      {/* LOGOUT */}
      <button
        onClick={onLogout}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#E0A092] transition hover:bg-[#49332F]"
      >
        <LogOut size={17} />
        Logout
      </button>
    </div>
  );
}
