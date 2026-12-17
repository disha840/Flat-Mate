

"use client";

import { useEffect, useMemo, useState } from "react";
import api from "@/axios/api";

import {
  Bell,
  RefreshCw,
  Wallet,
  Banknote,
  Broom,
  Receipt,
  Users,
  House,
  CheckCircle2,
  Clock,
  Inbox,
  PartyPopper,
  AlertCircle,
} from "lucide-react";

const getNotificationsArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.notifications)) return data.notifications;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const getNotificationIcon = (type = "") => {
  const icons = {
    settlement_received: Wallet,
    settlement_paid: Banknote,
    chore_assigned: Broom,
    expense_added: Receipt,
    invitation: Users,
    household_invitation: House,
  };

  return icons[type] || Bell;
};

const formatTime = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [markingIds, setMarkingIds] = useState([]);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/notification/get-notifications"
      );

      const data = getNotificationsArray(response.data);

      setNotifications(
        data.map((item) => ({
          ...item,
          isRead: Boolean(item.isRead ?? item.read),
        }))
      );
    } catch (err) {
      console.error("Get Notifications Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load notifications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Mark notification as read
  const handleNotificationClick = async (notification) => {
    if (!notification?._id) return;

    const notificationId = notification._id;

    // Already read or request in progress
    if (
      notification.isRead ||
      markingIds.includes(notificationId)
    ) {
      return;
    }

    try {
      setMarkingIds((previous) => [
        ...previous,
        notificationId,
      ]);

      await api.patch(
        `/notification/${notificationId}/read`,
        {}
      );

      // Update notification UI
      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notificationId
            ? {
                ...item,
                isRead: true,
                read: true,
              }
            : item
        )
      );
    } catch (err) {
      console.error("Mark Notification Read Error:", err);

      alert(
        err.response?.data?.message ||
          "Could not mark notification as read."
      );
    } finally {
      setMarkingIds((previous) =>
        previous.filter((id) => id !== notificationId)
      );
    }
  };

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    if (activeFilter === "unread") {
      return notifications.filter((item) => !item.isRead);
    }

    if (activeFilter === "read") {
      return notifications.filter((item) => item.isRead);
    }

    return notifications;
  }, [notifications, activeFilter]);

  // Unread count
  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  const filters = [
    { label: "All", value: "all" },
    { label: "Unread", value: "unread" },
    { label: "Read", value: "read" },
  ];

  return (
    <div className="min-h-screen bg-[#F6F8F6] p-4 md:p-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#DDF2E7] flex items-center justify-center">
              <Bell size={22} className="text-[#176B50]" />
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-[#1F2937]">
              Notifications
            </h1>
          </div>

          <p className="text-gray-500 text-sm mt-3">
            Stay updated with your household activities.
          </p>
        </div>

        <button
          onClick={fetchNotifications}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 bg-white border border-gray-200 text-[#176B50] px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#DDF2E7] transition disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary Card */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#DDF2E7] flex items-center justify-center">
            <Bell size={23} className="text-[#176B50]" />
          </div>

          <div>
            <p className="text-sm text-gray-500 font-medium">
              Unread notifications
            </p>

            <h2 className="text-2xl font-bold text-[#176B50] mt-0.5">
              {unreadCount}
            </h2>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {filters.map((filter) => (
          <button
            key={filter.value}
            onClick={() => setActiveFilter(filter.value)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
              activeFilter === filter.value
                ? "bg-[#176B50] text-white shadow-sm"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-[#DDF2E7] hover:text-[#176B50]"
            }`}
          >
            {filter.label}

            {filter.value === "unread" && (
              <span className="ml-2">
                ({unreadCount})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <p className="text-sm">{error}</p>
          </div>

          <button
            onClick={fetchNotifications}
            className="font-semibold text-sm underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Notifications */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
          <div className="w-9 h-9 border-4 border-[#176B50] border-t-transparent rounded-full animate-spin mx-auto" />

          <p className="text-gray-500 mt-4 text-sm">
            Loading notifications...
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          {filteredNotifications.length === 0 ? (
            <div className="text-center py-16 px-5">
              <div className="w-16 h-16 rounded-2xl bg-[#DDF2E7] flex items-center justify-center mx-auto mb-4">
                {activeFilter === "unread" ? (
                  <PartyPopper
                    size={30}
                    className="text-[#176B50]"
                  />
                ) : (
                  <Inbox
                    size={30}
                    className="text-[#176B50]"
                  />
                )}
              </div>

              <h2 className="text-lg font-bold text-[#1F2937]">
                {activeFilter === "unread"
                  ? "You're all caught up!"
                  : activeFilter === "read"
                  ? "No read notifications"
                  : "No notifications yet"}
              </h2>

              <p className="text-sm text-gray-400 mt-2">
                {activeFilter === "unread"
                  ? "You have no unread notifications."
                  : "Your household updates will appear here."}
              </p>
            </div>
          ) : (
            <div>
              {filteredNotifications.map((notification) => {
                const isUnread = !notification.isRead;

                const isMarking = markingIds.includes(
                  notification._id
                );

                const NotificationIcon = getNotificationIcon(
                  notification.type
                );

                return (
                  <div
                    key={notification._id}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      handleNotificationClick(notification)
                    }
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" ||
                        e.key === " "
                      ) {
                        e.preventDefault();
                        handleNotificationClick(notification);
                      }
                    }}
                    className={`flex gap-4 p-5 border-b border-gray-100 last:border-0 transition cursor-pointer ${
                      isUnread
                        ? "bg-[#F3FAF6] hover:bg-[#EAF6EF]"
                        : "bg-white hover:bg-gray-50"
                    } ${
                      isMarking
                        ? "opacity-70 pointer-events-none"
                        : ""
                    }`}
                  >
                    {/* Icon */}
                    <div className="w-11 h-11 shrink-0 rounded-xl bg-[#DDF2E7] flex items-center justify-center">
                      <NotificationIcon
                        size={21}
                        className="text-[#176B50]"
                      />
                    </div>

                    {/* Notification Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-[#1F2937] capitalize">
                            {notification.title ||
                              notification.type?.replaceAll("_", " ") ||
                              "Household Notification"}
                          </h3>

                          <p className="text-sm text-gray-600 mt-1 break-words leading-relaxed">
                            {notification.message ||
                              "You have a new household update."}
                          </p>

                          <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-3">
                            <Clock size={13} />
                            <span>
                              {formatTime(notification.createdAt)}
                            </span>
                          </div>
                        </div>

                        {/* Unread Indicator */}
                        {isUnread && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#176B50] shrink-0 mt-2" />
                        )}
                      </div>

                      {/* Read Status */}
                      {isMarking && (
                        <p className="text-xs text-[#176B50] mt-3 flex items-center gap-1.5">
                          <RefreshCw
                            size={13}
                            className="animate-spin"
                          />
                          Marking as read...
                        </p>
                      )}

                      {!isUnread && (
                        <p className="text-xs text-gray-400 mt-3 flex items-center gap-1.5">
                          <CheckCircle2
                            size={14}
                            className="text-[#176B50]"
                          />
                          Read
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
