"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import RequireRole from "@/lib/RequireRole";
import SongDisplay from "@/components/SongDisplay";
import { Button } from "@/components/ui/button";
import { useQueryPlaylistQuery } from "@/features/playlists/playlistsApiSlice";

function ProjectorContent() {
  const { id } = useParams();
  const router = useRouter();
  const { data, isLoading } = useQueryPlaylistQuery(id);
  const playlist = data?.playlist;

  const songs = useMemo(
    () => (playlist?.songs || []).filter((entry) => entry?.songId),
    [playlist],
  );
  const [index, setIndex] = useState(0);
  const safeIndex = Math.min(index, Math.max(songs.length - 1, 0));
  const current = songs[safeIndex]?.songId;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goPrevious = () => {
    setIndex((prev) => Math.max(prev - 1, 0));
    scrollToTop();
  };
  const goNext = () => {
    setIndex((prev) => Math.min(prev + 1, songs.length - 1));
    scrollToTop();
  };

  const navigation = songs.length > 1 && (
    <>
      <Button
        variant="outline"
        disabled={safeIndex === 0}
        onClick={goPrevious}
        className="border-theme-gold bg-theme-cream"
      >
        <ChevronLeft className="mr-1 h-4 w-4" />
        Previous
      </Button>
      <Button
        variant="outline"
        disabled={safeIndex >= songs.length - 1}
        onClick={goNext}
        className="border-theme-gold bg-theme-cream"
      >
        Next
        <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </>
  );

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-theme-gold/90">
        <LoaderCircle className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-theme-gold/90 text-white">
        Playlist not found.
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-theme-gold/90 px-4 py-6">
      <Image
        loading="eager"
        src="/images/backgrounds/grid-noise.png"
        alt="grid noise image background"
        width={1200}
        height={1200}
        className="fixed top-0 left-0 z-0 h-full w-full object-cover"
      />

      <main className="relative z-10 mx-auto max-w-5xl space-y-4">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/50 bg-[#fff6] px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-lg font-bold text-slate-900">
              {playlist.title}
            </p>
            <p className="text-xs text-slate-600">
              {songs.length ? `${safeIndex + 1} / ${songs.length}` : "No songs"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {navigation}
            <Button
              variant="outline"
              className="border-theme-gold bg-theme-cream"
              onClick={() => router.push(`/home/playlists/${playlist._id}`)}
            >
              Exit
            </Button>
          </div>
        </div>

        <div className="flex min-h-[60vh] items-center justify-center rounded-2xl border border-white/50 bg-[#fff8] p-6">
          {current ? (
            <div className="w-full max-w-3xl">
              <SongDisplay
                song={current}
                partTitles={true}
                centered={true}
                hideLinks={true}
              />
            </div>
          ) : (
            <p className="text-slate-700">This playlist has no songs.</p>
          )}
        </div>

        {navigation && (
          <div className="flex items-center justify-center gap-3 pb-4">
            {navigation}
          </div>
        )}
      </main>
    </div>
  );
}

export default function PlaylistProjectorPage() {
  return (
    <RequireRole
      requiredRole="liturgy"
      title="Projector view"
      description="Only liturgy roles and above can use the projector view."
    >
      <ProjectorContent />
    </RequireRole>
  );
}
