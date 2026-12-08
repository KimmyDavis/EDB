"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Bell, LoaderCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import useAdminUsers from "@/hooks/use-admin-users";
import { useQuerySubscriptionCountQuery } from "@/features/notifications/notificationsApiSlice";
import { ADMIN_ACTIONS } from "@/constants/admin-actions";
import {
  isBannableUser,
  isDeletionEligible,
  isElevatedRole,
} from "@/lib/admin-user-rules";

export default function AdminActionsPage() {
  const { users, isLoading } = useAdminUsers();
  const { data: subscriptionData, isLoading: isLoadingSubs } =
    useQuerySubscriptionCountQuery();

  const counts = useMemo(() => {
    const list = users || [];

    return {
      users: list.length,
      verify: list.filter((user) => !user?.verified).length,
      roles: list.filter(isElevatedRole).length,
      ban: list.filter((user) => !!user?.banned).length,
      delete: list.filter(isDeletionEligible).length,
      notify: subscriptionData?.count ?? 0,
    };
  }, [users, subscriptionData]);

  const bannableCount = useMemo(
    () => (users || []).filter(isBannableUser).length,
    [users],
  );

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap items-start justify-end gap-3">
        <Badge
          variant="secondary"
          className="flex items-center gap-1.5 border-theme-gold/40 bg-theme-cream/30 text-slate-900"
        >
          <Bell className="h-3.5 w-3.5 text-theme-gold" />
          {isLoadingSubs
            ? "Loading…"
            : `${subscriptionData?.count ?? 0} subscribed devices`}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {ADMIN_ACTIONS.map((action) => {
          const Icon = action.icon;
          const count = counts[action.key] ?? 0;
          const isCardLoading =
            action.key === "notify" ? isLoadingSubs : isLoading;

          return (
            <Link
              key={action.key}
              href={action.path}
              className="group rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="h-full bg-[#fff7] border-theme-gold/40 transition-shadow group-hover:shadow-md group-hover:border-theme-gold/70">
                <CardContent className="flex h-full flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-theme-gold/15 text-theme-gold">
                      <Icon className="h-5 w-5" />
                    </span>
                    {isCardLoading ? (
                      <Skeleton className="h-5 w-14" />
                    ) : (
                      <Badge
                        variant="secondary"
                        className="border-theme-gold/40 bg-theme-cream/30 text-slate-900"
                      >
                        {count} {action.countLabel}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-slate-900">
                      {action.title}
                    </h2>
                    <p className="text-sm text-slate-700">{action.description}</p>
                  </div>

                  {action.key === "ban" && !isLoading && bannableCount > 0 ? (
                    <p className="text-xs text-slate-600">
                      {bannableCount} active accounts can be banned.
                    </p>
                  ) : (
                    <p className="text-xs text-slate-600" />
                  )}

                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-theme-gold">
                    Open
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {isLoading && (
        <p className="mt-6 flex items-center gap-2 text-sm text-slate-700">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Loading account counts...
        </p>
      )}
    </div>
  );
}
