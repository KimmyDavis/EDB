"use client";

import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const formatTimestamp = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function NotificationPreview({
  notification,
  open,
  onOpenChange,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] bg-theme-cream border border-theme-gold/40 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-slate-900">
            {notification?.title || "Notification"}
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            {formatTimestamp(notification?.createdAt)}
          </DialogDescription>
        </DialogHeader>

        {notification?.image && (
          <Image
            src={notification.image}
            alt=""
            width={1200}
            height={675}
            unoptimized
            className="h-auto max-h-[50vh] w-full rounded-lg object-contain"
          />
        )}

        {notification?.body && (
          <p className="whitespace-pre-wrap text-sm text-slate-800">
            {notification.body}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
