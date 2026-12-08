"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

const getInitials = (user) => {
  const source = user?.name || user?.username || user?.email || "";
  const parts = source.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function ProfileAvatar({
  user,
  size = 96,
  onClick,
  className,
}) {
  const content = user?.image ? (
    <Image
      src={user.image}
      alt={user?.name || "Profile photo"}
      width={size}
      height={size}
      unoptimized
      className="h-full w-full rounded-full object-cover"
    />
  ) : (
    <span
      className="font-semibold text-white"
      style={{ fontSize: Math.max(12, Math.round(size * 0.34)) }}
    >
      {getInitials(user)}
    </span>
  );

  const base = cn(
    "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-theme-gold",
    className,
  );
  const style = { width: size, height: size };

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={style}
        className={cn(base, "cursor-pointer")}
        aria-label="View profile photo"
      >
        {content}
      </button>
    );
  }

  return (
    <div style={style} className={base}>
      {content}
    </div>
  );
}
