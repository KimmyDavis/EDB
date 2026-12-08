"use client";

import { useState } from "react";
import { Bell, CheckCheck, LoaderCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import NotificationList from "@/components/notifications/NotificationList";
import NotificationPreview from "@/components/notifications/NotificationPreview";
import {
  useClearAllNotificationsMutation,
  useDismissNotificationMutation,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useQueryNotificationsQuery,
} from "@/features/notifications/notificationsApiSlice";

export default function NotificationsPage() {
  const { data, isLoading } = useQueryNotificationsQuery();
  const [markRead] = useMarkNotificationReadMutation();
  const [dismiss] = useDismissNotificationMutation();
  const [markAllRead, { isLoading: isMarkingAll }] =
    useMarkAllNotificationsReadMutation();
  const [clearAll, { isLoading: isClearing }] =
    useClearAllNotificationsMutation();
  const [active, setActive] = useState(null);

  const notifications = data?.notifications || [];
  const hasUnread = notifications.some((notification) => !notification.read);

  const handleOpen = (notification) => {
    setActive(notification);
    if (!notification.read) markRead(notification._id);
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bell className="h-6 w-6 text-theme-gold" />
        </div>
        {notifications.length > 0 && (
          <div className="flex items-center gap-2">
            {hasUnread && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isMarkingAll}
                onClick={() => markAllRead()}
                className="flex items-center gap-1"
              >
                <CheckCheck className="h-4 w-4" />
                Mark all read
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isClearing}
              onClick={() => clearAll()}
              className="flex items-center gap-1 text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
              Clear all
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <LoaderCircle className="h-6 w-6 animate-spin text-theme-gold" />
        </div>
      ) : (
        <NotificationList
          notifications={notifications}
          onOpen={handleOpen}
          onDismiss={(notification) => dismiss(notification._id)}
        />
      )}

      <NotificationPreview
        notification={active}
        open={!!active}
        onOpenChange={(next) => {
          if (!next) setActive(null);
        }}
      />
    </div>
  );
}
