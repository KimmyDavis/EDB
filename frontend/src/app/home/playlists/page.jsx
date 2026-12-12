"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/authClient";
import { canAccessRole } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import PlaylistCard from "@/components/playlists/PlaylistCard";
import {
  useDeletePlaylistMutation,
  useQueryPlaylistsQuery,
} from "@/features/playlists/playlistsApiSlice";

export default function PlaylistsPage() {
  const router = useRouter();
  const { data } = authClient.useSession();
  const canManage = canAccessRole(data?.user?.role, "liturgy");

  const { data: listData, isLoading } = useQueryPlaylistsQuery();
  const [deletePlaylist, { isLoading: isDeleting }] =
    useDeletePlaylistMutation();
  const [pendingDelete, setPendingDelete] = useState(null);

  const playlists = listData?.playlists || [];

  const openCreate = () => {
    router.push("/home/playlists/new");
  };
  const openEdit = (playlist) => {
    router.push(`/home/playlists/${playlist._id}/edit`);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deletePlaylist(pendingDelete._id).unwrap();
      toast.success("Playlist deleted.");
      setPendingDelete(null);
    } catch (error) {
      toast.error(error?.data?.message || "Could not delete the playlist.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl p-6">
      {canManage && (
        <div className="mb-4 flex justify-end">
          <Button
            type="button"
            onClick={openCreate}
            className="flex items-center gap-2 bg-theme-gold hover:bg-theme-gold/90"
          >
            <Plus className="h-4 w-4" />
            New playlist
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <LoaderCircle className="h-6 w-6 animate-spin text-theme-gold" />
        </div>
      ) : playlists.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-700">
          No playlists yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {playlists.map((playlist) => (
            <PlaylistCard
              key={playlist._id}
              playlist={playlist}
              canManage={canManage}
              onEdit={openEdit}
              onDelete={setPendingDelete}
            />
          ))}
        </div>
      )}

      <Dialog
        open={!!pendingDelete}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPendingDelete(null);
        }}
      >
        <DialogContent className="bg-theme-cream border border-theme-gold/40">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900">
              <Trash2 className="h-5 w-5 text-theme-gold" />
              Delete this playlist?
            </DialogTitle>
            <DialogDescription className="text-slate-700">
              &ldquo;{pendingDelete?.title || "This playlist"}&rdquo; will be
              removed. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2 border-0 bg-transparent p-0">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setPendingDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={confirmDelete}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
