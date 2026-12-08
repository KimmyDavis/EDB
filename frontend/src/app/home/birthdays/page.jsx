"use client";

import { useMemo } from "react";
import { Cake, LoaderCircle } from "lucide-react";
import RequireRole from "@/lib/RequireRole";
import BirthdaysList from "@/components/admin/BirthdaysList";
import TodayBirthdays from "@/components/admin/TodayBirthdays";
import { useQueryRealUsersQuery } from "@/features/users/usersApiSlice";
import {
  getLegacyBirthdateMonth,
  getLegacyBirthdateParts,
  isBirthdayInMonth,
  isBirthdayToday,
} from "@/lib/date-of-birth";
import { isTestAccount } from "@/lib/admin-user-rules";

function BirthdaysContent() {
  const currentMonth = new Date().getMonth();
  const { data, isLoading } = useQueryRealUsersQuery();

  const users = useMemo(() => {
    const list = (data?.users || []).filter((user) => !isTestAccount(user));
    return list.filter(
      (user) =>
        isBirthdayInMonth(user?.dateOfBirth, currentMonth) ||
        getLegacyBirthdateMonth(user?.birthdate) === currentMonth,
    );
  }, [data, currentMonth]);

  const todayUsers = useMemo(() => {
    const now = new Date();
    const todayDay = now.getDate();
    return users.filter((user) => {
      if (isBirthdayToday(user?.dateOfBirth, now)) return true;
      const legacy = getLegacyBirthdateParts(user?.birthdate);
      return legacy && legacy.day === todayDay && legacy.month === currentMonth;
    });
  }, [users, currentMonth]);

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <LoaderCircle className="h-6 w-6 animate-spin text-theme-gold" />
      </div>
    );
  }

  return (
    <>
      <TodayBirthdays users={todayUsers} />
      <BirthdaysList users={users} />
    </>
  );
}

export default function BirthdaysPage() {
  return (
    <RequireRole
      requiredRole="media"
      title="Birthdays"
      description="You do not have permission to view this page."
    >
      <div className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <Cake className="h-6 w-6 text-theme-gold" />
        </div>
        <BirthdaysContent />
      </div>
    </RequireRole>
  );
}
