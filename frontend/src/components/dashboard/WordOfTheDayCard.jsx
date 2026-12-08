"use client";

import { BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatDisplayDate } from "@/lib/date";

export default function WordOfTheDayCard({ entry }) {
  if (!entry) return null;

  return (
    <Card className="relative max-w-2xl bg-[#fff5] border-theme-gold/30">
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-theme-gold" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-gold">
              Word of the Day · {formatDisplayDate(entry.date)}
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              {entry.scripture || "Scripture of the day"}
            </h2>
          </div>
        </div>

        {entry.body && (
          <blockquote className="whitespace-pre-wrap border-l-2 border-theme-gold/50 pl-3 text-sm italic text-slate-700">
            {entry.body}
          </blockquote>
        )}

        {entry.devotional && (
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Devotional
            </p>
            <p className="whitespace-pre-wrap text-sm text-slate-700">
              {entry.devotional}
            </p>
          </div>
        )}
      </CardContent>
      <span className="pointer-events-none absolute bottom-1.5 right-3 text-[10px] font-semibold tracking-wide text-theme-gold">
        EDB
      </span>
    </Card>
  );
}
