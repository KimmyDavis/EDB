"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Cake, ShieldCheck, UserCheck, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  getLegacyBirthdateMonth,
  isBirthdayInMonth,
} from "@/lib/date-of-birth";
import { hasCompleteAccountDetails } from "@/constants/required-profile-info";
import { isTestAccount } from "@/lib/admin-user-rules";

export default function AdminUsersStats({ users = [] }) {
  const stats = useMemo(() => {
    const list = (users || []).filter((user) => !isTestAccount(user));
    const currentMonth = new Date().getMonth();
    return [
      {
        key: "eligible",
        label: "Eligible",
        value: list.filter(hasCompleteAccountDetails).length,
        icon: Users,
      },
      {
        key: "birthdays",
        label: "Birthdays",
        value: list.filter(
          (user) =>
            isBirthdayInMonth(user?.dateOfBirth, currentMonth) ||
            getLegacyBirthdateMonth(user?.birthdate) === currentMonth,
        ).length,
        icon: Cake,
        href: "/home/birthdays",
      },
      {
        key: "verified",
        label: "Verified",
        value: list.filter((user) => !!user?.verified).length,
        icon: ShieldCheck,
      },
      {
        key: "pending",
        label: "Pending",
        value: list.filter((user) => !user?.verified).length,
        icon: UserCheck,
      },
    ];
  }, [users]);

  return (
    <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const card = (
          <Card
            className={`w-32 shrink-0 bg-[#fff7] border-theme-gold/40 py-2 gap-1 ${
              stat.href ? "transition-shadow hover:shadow-md hover:border-theme-gold/70" : ""
            }`}
          >
            <CardContent className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-theme-gold/15 text-theme-gold">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-lg font-bold leading-none text-slate-900">
                  {stat.value}
                </p>
                <p className="mt-0.5 truncate text-[11px] font-medium text-slate-700">
                  {stat.label}
                </p>
              </div>
            </CardContent>
          </Card>
        );

        if (stat.href) {
          return (
            <Link key={stat.key} href={stat.href} className="shrink-0">
              {card}
            </Link>
          );
        }

        return (
          <div key={stat.key} className="shrink-0">
            {card}
          </div>
        );
      })}
    </div>
  );
}
