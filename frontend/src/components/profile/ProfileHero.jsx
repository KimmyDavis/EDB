"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getUserRole } from "@/lib/admin-user-rules";
import { formatCountdown, getBirthdayInfo } from "@/lib/birthday-countdown";
import { cn } from "@/lib/utils";
import AvatarEditor from "./AvatarEditor";

export default function ProfileHero({ user, onAvatarClick }) {
  const birthday = getBirthdayInfo(user);

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-theme-gold/40 bg-[#fff7] p-6 sm:flex-row">
      <AvatarEditor user={user} onPreview={onAvatarClick} size={96} />
      <div className="text-center sm:text-left">
        <h1 className="text-2xl font-bold text-slate-900">
          {user?.name || user?.username || "Member"}
        </h1>
        <p className="text-sm text-slate-700">{user?.email}</p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <Badge variant="outline" className="capitalize border-theme-gold/40">
            {getUserRole(user)}
          </Badge>
          {birthday.hasBirthday && (
            <Badge
              variant="secondary"
              className="bg-theme-cream/40 text-slate-900"
            >
              {formatCountdown(birthday)}
            </Badge>
          )}
        </div>
      </div>

      <Link
        href="/auth/edit-profile"
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "sm:ml-auto",
        )}
      >
        <Pencil className="h-3.5 w-3.5" />
        Edit profile
      </Link>
    </div>
  );
}
