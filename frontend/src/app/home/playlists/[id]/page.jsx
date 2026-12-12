"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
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
      <div className="relative flex min-h-screen items-center justify-center bg-theme-gold/90">
        <Image
          loading="eager"
          src="/images/backgrounds/grid-noise.png"
          alt="grid noise image background"
          width={1200}
          height={1200}
          className="fixed top-0 left-0 z-0 h-full w-full object-cover"
        />
        <LoaderCircle className="relative z-10 h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-theme-gold/90">
        <Image
          loading="eager"
          src="/images/backgrounds/grid-noise.png"
          alt="grid noise image background"
          width={1200}
          height={1200}
          className="fixed top-0 left-0 z-0 h-full w-full object-cover"
        />
        <div className="relative z-10 rounded-2xl border border-white/50 bg-[#fff6] p-6 text-center">
          <p className="text-slate-700">Playlist not found.</p>
        </div>
      </div>
    );
  }

  const songs = (playlist.songs || []).filter((entry) => entry?.songId);

  return (
    <div className="relative min-h-screen bg-theme-gold/90 p-4 sm:p-6">
      <Image
        loading="eager"
        src="/images/backgrounds/grid-noise.png"
        alt="grid noise image background"
        width={1200}
        height={1200}
        className="fixed top-0 left-0 z-0 h-full w-full object-cover"
      />

      <div className="sticky top-4 right-4 sm:top-6 sm:right-6 w-full z-30">
        <div className="flex items-center justify-end gap-2">
          {canManage && (
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() =>
                router.push(`/home/playlists/${playlist._id}/projector-view`)
              }
              aria-label="Open projector view"
              title="Open projector view"
              className="bg-theme-cream border-theme-gold"
            >
              <Projector size={16} />
            </Button>
          )}
          <PlaylistShare
            playlistId={playlist._id}
            iconOnly={true}
            className="bg-theme-cream border-theme-gold ml-auto"
          />
        </div>
      </div>

      <main className="relative z-10 max-w-5xl mx-auto pt-7 sm:pt-16">
        <div className="mb-4">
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
      </main>
    </div>
  );
}
