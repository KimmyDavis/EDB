"use client";

import { useQueryUnreadCountQuery } from "@/features/notifications/notificationsApiSlice";

/*
useUnreadNotifications
does: exposes the current user's unread notification count. RTK Query caches
      it; pollingInterval keeps the red dots fresh while the app is open.
returns: { count, hasUnread }
*/
export default function useUnreadNotifications({
  pollingInterval = 60000,
  enabled = true,
} = {}) {
  const { data } = useQueryUnreadCountQuery(undefined, {
    pollingInterval,
    skip: !enabled,
  });
  const count = data?.count || 0;
  return { count, hasUnread: count > 0 };
}
