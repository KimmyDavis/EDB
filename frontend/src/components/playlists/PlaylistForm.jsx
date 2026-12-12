"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ListMusic, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  useCreatePlaylistMutation,
  useUpdatePlaylistMutation,
} from "@/features/playlists/playlistsApiSlice";
import PlaylistSongPicker from "./PlaylistSongPicker";

const buildItems = (playlist) => {
  if (!Array.isArray(playlist?.songs)) return [];
  return playlist.songs
    .filter((entry) => entry?.songId)
    .map((entry) => ({ song: entry.songId, section: entry.section || "" }));
};

export default function PlaylistForm({ playlist }) {
  const router = useRouter();
  const [title, setTitle] = useState(playlist?.title || "");
  const [description, setDescription] = useState(playlist?.description || "");
  const [items, setItems] = useState(() => buildItems(playlist));
  const [createPlaylist, { isLoading: isCreating }] =
    useCreatePlaylistMutation();
  const [updatePlaylist, { isLoading: isUpdating }] =
    useUpdatePlaylistMutation();
  const isSaving = isCreating || isUpdating;
  const isEditing = Boolean(playlist?._id);

  const addSong = (song, section) => {
    setItems((prev) => {
      if (prev.some((item) => String(item.song._id) === String(song._id))) {
        return prev;
      }
      return [...prev, { song, section }];
    });
  };

  const removeAt = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const save = async () => {
    if (!title.trim()) {
      toast.error("Please enter a title.");
      return;
    }
    const payload = {
      title: title.trim(),
      description: description.trim(),
      songs: items.map((item) => ({
        songId: item.song._id,
        section: item.section,
      })),
    };

    try {
      if (isEditing) {
        await updatePlaylist({ id: playlist._id, ...payload }).unwrap();
        toast.success("Playlist updated.");
      } else {
        await createPlaylist(payload).unwrap();
        toast.success("Playlist created.");
      }
      router.push("/home/playlists");
    } catch (error) {
      toast.error(error?.data?.message || "Could not save the playlist.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <ListMusic className="h-5 w-5 text-theme-gold" />
          {isEditing ? "Edit playlist" : "New playlist"}
        </h1>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/home/playlists")}
          className="flex items-center gap-1"
        >
          <X className="h-4 w-4" />
          Close
        </Button>
      </div>

      <Card className="bg-[#fff7] border-theme-gold/40">
        <CardContent className="space-y-5">
          <div className="space-y-1">
            <label
              htmlFor="playlist-title"
              className="text-sm font-medium text-slate-700"
            >
              Title
            </label>
            <Input
              id="playlist-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Playlist title"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="playlist-description"
              className="text-sm font-medium text-slate-700"
            >
              Description (optional)
            </label>
            <Textarea
              id="playlist-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What is this playlist for?"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <span className="text-sm font-medium text-slate-700">
              Songs ({items.length})
            </span>
            {items.length > 0 && (
              <ul className="space-y-1">
                {items.map((item, index) => (
                  <li
                    key={`${item.song._id}-${index}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-theme-gold/25 bg-white/70 px-3 py-1.5"
                  >
                    <span className="min-w-0 truncate text-sm text-slate-900">
                      {index + 1}. {item.song.title || "Untitled"}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAt(index)}
                      aria-label="Remove song"
                      className="shrink-0 text-slate-400 transition hover:text-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <PlaylistSongPicker
              selectedIds={items.map((item) => item.song._id)}
              onAdd={addSong}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-theme-gold/25 pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => router.push("/home/playlists")}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isSaving}
              onClick={save}
              className="bg-theme-gold hover:bg-theme-gold/90"
            >
              {isSaving ? (
                <span className="flex items-center gap-2">
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Saving...
                </span>
              ) : (
                "Save playlist"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
