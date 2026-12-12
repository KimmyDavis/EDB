"use client";

import { useParams, useRouter } from "next/navigation";
import { LoaderCircle, ListMusic, Projector } from "lucide-react";
import { authClient } from "@/lib/authClient";
import { canAccessRole } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import SongDisplay from "@/components/SongDisplay";
import PlaylistShare from "@/components/playlists/PlaylistShare";
import { useQueryPlaylistQuery } from "@/features/playlists/playlistsApiSlice";

export default function PlaylistDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: sessionData } = authClient.useSession();
  const canManage = canAccessRole(sessionData?.user?.role, "liturgy");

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
        <Card className="bg-[#fff5]">
          <CardContent className="pt-6 text-slate-700">
            Playlist not found.
          </CardContent>
        </Card>
      </div>
    );
  }

  const songs = (playlist.songs || []).filter((entry) => entry?.songId);

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <ListMusic className="h-5 w-5 text-theme-gold" />
            {playlist.title}
          </h1>
          {playlist.description && (
            <p className="mt-1 text-sm text-slate-600">
              {playlist.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <PlaylistShare playlistId={playlist._id} />
          {canManage && (
            <Button
              type="button"
              className="flex items-center gap-1 bg-theme-gold hover:bg-theme-gold/90"
              onClick={() =>
                router.push(`/home/playlists/${playlist._id}/projector-view`)
              }
            >
              <Projector className="h-4 w-4" />
              Projector
            </Button>
          )}
        </div>
      </div>

      {songs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-700">
          This playlist has no songs yet.
        </div>
      ) : (
        <div className="space-y-4">
          {songs.map((entry, index) => (
            <Card key={`${entry.songId._id}-${index}`} className="bg-[#fff5]">
              <CardContent className="pt-4">
                <div className="text-lg sm:text-2xl">
                  <SongDisplay
                    song={entry.songId}
                    partTitles={true}
                    className="w-full max-w-full"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
