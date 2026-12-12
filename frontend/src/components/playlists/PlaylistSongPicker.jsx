"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { songsApiSlice } from "@/features/songs/songsApiSlice";

const FILTERS = [
  { key: "praise", label: "Praise" },
  { key: "worship", label: "Worship" },
  { key: "both", label: "Both" },
];

const matchesFilter = (song, filter) => {
  if (filter === "praise") return song.category === "praise";
  if (filter === "worship") return song.category === "worship";
  return song.service === "both";
};

export default function PlaylistSongPicker({ selectedIds = [], onAdd }) {
  const [filter, setFilter] = useState("praise");
  const [search, setSearch] = useState("");

  const { data, isLoading } = songsApiSlice.useQuerySongsQuery({
    id: "",
    service: "",
    section: "",
    category: "",
    title: "",
    code: "",
  });

  const songs = useMemo(() => data?.songs || [], [data]);
  const ids = new Set(selectedIds.map(String));

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return songs
      .filter((song) => matchesFilter(song, filter))
      .filter(
        (song) => !term || (song.title || "").toLowerCase().includes(term),
      );
  }, [songs, filter, search]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((entry) => (
          <Button
            key={entry.key}
            type="button"
            size="sm"
            variant={filter === entry.key ? "default" : "outline"}
            onClick={() => setFilter(entry.key)}
            className={
              filter === entry.key
                ? "bg-theme-gold hover:bg-theme-gold/90"
                : ""
            }
          >
            {entry.label}
          </Button>
        ))}
      </div>

      <Input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search songs..."
        className="max-w-sm"
      />

      <div className="max-h-64 overflow-y-auto rounded-lg border border-theme-gold/25 bg-white/60">
        {isLoading ? (
          <p className="p-3 text-sm text-slate-600">Loading songs...</p>
        ) : filtered.length === 0 ? (
          <p className="p-3 text-sm text-slate-600">
            No songs match this filter.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filtered.map((song) => {
              const added = ids.has(String(song._id));
              return (
                <li
                  key={song._id}
                  className="flex items-center justify-between gap-2 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {song.title || "Untitled"}
                    </p>
                    <p className="text-xs capitalize text-slate-500">
                      {[song.category, song.service]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={added}
                    onClick={() => onAdd(song, filter)}
                    className="flex shrink-0 items-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {added ? "Added" : "Add"}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
