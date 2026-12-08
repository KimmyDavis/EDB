"use client";

import Image from "next/image";
import { Bell, X } from "lucide-react";

const formatTimestamp = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function NotificationList({
  notifications = [],
  onOpen,
  onDismiss,
}) {
  if (notifications.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-700">
        <Bell className="mx-auto mb-2 h-6 w-6 text-theme-gold" />
        <p>No notifications yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {notifications.map((notification) => {
        const unread = !notification.read;
        return (
          <div
            key={notification._id}
            className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 transition hover:shadow-md ${
              unread
                ? "border-theme-gold/50 bg-theme-gold/5"
                : "border-slate-200 bg-white/80"
            }`}
          >
            <button
              type="button"
              onClick={() => onOpen(notification)}
              className="flex min-w-0 flex-1 items-start gap-3 text-left"
            >
              {notification.image ? (
                <Image
                  src={notification.image}
                  alt=""
                  width={56}
                  height={56}
                  unoptimized
                  className="h-14 w-14 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-theme-gold/15 text-theme-gold">
                  <Bell className="h-4 w-4" />
                </span>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {notification.title}
                  </p>
                  {unread && (
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-theme-gold" />
                  )}
                </div>
                {notification.body && (
                  <p className="mt-0.5 line-clamp-2 text-sm text-slate-700">
                    {notification.body}
                  </p>
                )}
                <p className="mt-1 text-xs text-slate-500">
                  {formatTimestamp(notification.createdAt)}
                </p>
              </div>
            </button>

            {onDismiss && (
              <button
                type="button"
                onClick={() => onDismiss(notification)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
