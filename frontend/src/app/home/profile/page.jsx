"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { authClient } from "@/lib/authClient";
import ProfileHero from "@/components/profile/ProfileHero";
import ProfileAvatarOverlay from "@/components/profile/ProfileAvatarOverlay";
import ProfileInfoGrid from "@/components/profile/ProfileInfoGrid";
import ProfileMissingFields from "@/components/profile/ProfileMissingFields";
import ProfileEvents from "@/components/profile/ProfileEvents";

export default function ProfilePage() {
  const { data, isPending } = authClient.useSession();
  const user = data?.user;
  const [avatarOpen, setAvatarOpen] = useState(false);

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-6 w-6 animate-spin text-theme-gold" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-5xl p-6">
      <ProfileHero user={user} onAvatarClick={() => setAvatarOpen(true)} />

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <ProfileInfoGrid user={user} />
        <div className="space-y-4">
          <ProfileMissingFields user={user} />
        </div>
      </div>

      <ProfileEvents user={user} />

      <ProfileAvatarOverlay
        user={user}
        open={avatarOpen}
        onOpenChange={setAvatarOpen}
      />
    </div>
  );
}
