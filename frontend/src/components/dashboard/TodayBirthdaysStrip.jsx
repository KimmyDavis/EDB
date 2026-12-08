"use client";

import { Cake } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import ProfileAvatar from "@/components/profile/ProfileAvatar";

export default function TodayBirthdaysStrip({ users = [] }) {
  if (users.length === 0) return null;

  return (
    <Card className="max-w-2xl bg-[#fff5] border-theme-gold/30">
      <CardContent className="space-y-3">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-theme-gold">
          <Cake className="h-4 w-4" />
          Birthdays today
        </p>
        <div className="flex flex-wrap gap-3">
          {users.map((user) => (
            <div
              key={user.id || user._id}
              className="flex items-center gap-2 rounded-full bg-white/70 py-1 pl-1 pr-3"
            >
              <ProfileAvatar user={user} size={36} />
              <span className="text-sm font-medium text-slate-900">
                {user?.name || user?.username || "A member"}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
