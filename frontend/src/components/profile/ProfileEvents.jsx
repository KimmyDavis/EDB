"use client";

import Link from "next/link";
import { CalendarDays, ChevronRight, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQueryEventsQuery } from "@/features/events/eventsApiSlice";

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function ProfileEvents({ user }) {
  const userId = user?.id || user?._id;
  const { data, isLoading } = useQueryEventsQuery({ participantId: userId });
  const events = data?.events || [];

  return (
    <Card className="mt-4 bg-[#fff7] border-theme-gold/40">
      <CardHeader className="pb-3">
        <CardTitle className="text-slate-900">Events you joined</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {isLoading ? (
          <p className="text-sm text-slate-600">Loading events...</p>
        ) : events.length === 0 ? (
          <p className="text-sm text-slate-600">
            You haven&apos;t joined any events yet.
          </p>
        ) : (
          events.map((event) => (
            <Link
              key={event._id}
              href={`/home/events/event/${event._id}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-theme-gold/25 bg-white/70 px-3 py-2 transition hover:border-theme-gold/50"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {event.title || "Untitled event"}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  {event.date && (
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" />
                      {formatDate(event.date)}
                    </span>
                  )}
                  {event.venue && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {event.venue}
                    </span>
                  )}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  );
}
