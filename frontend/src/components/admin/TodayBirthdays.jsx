"use client";

import { Cake } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TodayBirthdays({ users = [] }) {
  return (
    <Card className="mb-4 bg-[#fff7] border-theme-gold/40">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Cake className="h-4 w-4 text-theme-gold" />
          Today
        </CardTitle>
      </CardHeader>
      <CardContent>
        {users.length === 0 ? (
          <p className="text-sm text-slate-600">No birthdays today.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {users.map((user) => (
              <li
                key={user.id || user._id}
                className="rounded-full bg-theme-gold/15 px-3 py-1 text-sm font-medium text-slate-900"
              >
                {user?.name || user?.username || "Unnamed user"}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
