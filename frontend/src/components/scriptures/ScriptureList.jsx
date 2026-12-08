"use client";

import { BookOpen, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDisplayDate } from "@/lib/date";

export default function ScriptureList({ scriptures = [], onEdit, onDelete }) {
  if (scriptures.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-700">
        <BookOpen className="mx-auto mb-2 h-6 w-6 text-theme-gold" />
        <p>No scripture entries yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {scriptures.map((entry) => (
        <Card key={entry._id} className="bg-[#fff7] border-theme-gold/40">
          <CardContent className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-theme-gold/15 px-3 py-1 text-xs font-medium text-theme-gold">
                {formatDisplayDate(entry.date)}
              </span>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Edit entry"
                  onClick={() => onEdit(entry)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Delete entry"
                  onClick={() => onDelete(entry)}
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-theme-gold" />
              <h3 className="text-lg font-semibold text-slate-900">
                {entry.scripture || "Untitled scripture"}
              </h3>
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
        </Card>
      ))}
    </div>
  );
}
