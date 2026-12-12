"use client";

import RequireRole from "@/lib/RequireRole";
import PlaylistForm from "@/components/playlists/PlaylistForm";

export default function NewPlaylistPage() {
  return (
    <RequireRole
      requiredRole="liturgy"
      title="New playlist"
      description="You do not have permission to create playlists."
    >
      <PlaylistForm />
    </RequireRole>
  );
}
