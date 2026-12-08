import { apiSlice } from "../../appState/api/apiSlice";

const LIST_TAGS = () => [
  { type: "Notifications", id: "LIST" },
  { type: "Notifications", id: "UNREAD" },
];

export const notificationsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    queryNotifications: builder.query({
      query: () => ({
        url: "/notifications",
        method: "GET",
      }),
      providesTags: () => [{ type: "Notifications", id: "LIST" }],
    }),
    queryUnreadCount: builder.query({
      query: () => ({
        url: "/notifications/unread-count",
        method: "GET",
      }),
      providesTags: () => [{ type: "Notifications", id: "UNREAD" }],
    }),
    querySubscriptionCount: builder.query({
      query: () => ({
        url: "/notifications/subscriptions/count",
        method: "GET",
      }),
      providesTags: () => [{ type: "Notifications", id: "SUBS" }],
    }),
    markNotificationRead: builder.mutation({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: "PATCH",
      }),
      invalidatesTags: LIST_TAGS,
    }),
    dismissNotification: builder.mutation({
      query: (id) => ({
        url: `/notifications/${id}/dismiss`,
        method: "PATCH",
      }),
      invalidatesTags: LIST_TAGS,
    }),
    markAllNotificationsRead: builder.mutation({
      query: () => ({
        url: "/notifications/read-all",
        method: "PATCH",
      }),
      invalidatesTags: LIST_TAGS,
    }),
    clearAllNotifications: builder.mutation({
      query: () => ({
        url: "/notifications/clear-all",
        method: "PATCH",
      }),
      invalidatesTags: LIST_TAGS,
    }),
    broadcastNotification: builder.mutation({
      query: (body) => ({
        url: "/notifications/broadcast",
        method: "POST",
        body,
      }),
      invalidatesTags: LIST_TAGS,
    }),
  }),
});

export const {
  useQueryNotificationsQuery,
  useQueryUnreadCountQuery,
  useQuerySubscriptionCountQuery,
  useMarkNotificationReadMutation,
  useDismissNotificationMutation,
  useMarkAllNotificationsReadMutation,
  useClearAllNotificationsMutation,
  useBroadcastNotificationMutation,
} = notificationsApiSlice;
