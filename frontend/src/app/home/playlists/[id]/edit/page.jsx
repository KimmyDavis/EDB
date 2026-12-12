"use client";

import { useParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import RequireRole from "@/lib/RequireRole";
import PlaylistForm from "@/components/playlists/PlaylistForm";
import { useQueryPlaylistQuery } from "@/features/playlists/playlistsApiSlice";

function EditPlaylistContent() {
  const { id } = useParams();
  const { data, isLoading } = useQueryPlaylistQuery(id);
  const playlist = data?.playlist;

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-6 w-6 animate-spin text-theme-gold" />
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-700">
          Playlist not found.
        </div>
      </div>
    );
  }

  return <PlaylistForm playlist={playlist} />;
}

export default function EditPlaylistPage() {
  return (
    <RequireRole
      requiredRole="liturgy"
      title="Edit playlist"
      description="You do not have permission to edit playlists."
    >
      <EditPlaylistContent />
    </RequireRole>
  );
}
