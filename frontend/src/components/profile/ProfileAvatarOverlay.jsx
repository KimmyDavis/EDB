"use client";

import Image from "next/image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export default function ProfileAvatarOverlay({ user, open, onOpenChange }) {
  if (!user?.image) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] bg-transparent p-0 ring-0 shadow-none sm:max-w-lg">
        <DialogTitle className="sr-only">Profile photo preview</DialogTitle>
        <Image
          src={user.image}
          alt={user?.name || "Profile photo"}
          width={1024}
          height={1024}
          unoptimized
          className="h-auto w-full rounded-xl object-contain"
        />
      </DialogContent>
    </Dialog>
  );
}
