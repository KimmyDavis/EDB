"use client";

import Link from "next/link";
import { ListMusic, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PlaylistCard({
  playlist,
  canManage,
  onEdit,
  onDelete,
}) {
  const songCount = playlist.songs?.length || 0;

  return (
    <Card className="h-full bg-[#fff7] border-theme-gold/40">
      <CardContent className="flex h-full flex-col gap-2 p-3">
        <Link href={`/home/playlists/${playlist._id}`} className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ListMusic className="h-4 w-4 shrink-0 text-theme-gold" />
            <span className="line-clamp-2">{playlist.title}</span>
          </p>
          {playlist.description && (
            <p className="mt-1 line-clamp-2 text-xs text-slate-600">
              {playlist.description}
            </p>
          )}
          <p className="mt-1 text-xs text-slate-500">
            {songCount} song{songCount === 1 ? "" : "s"}
          </p>
        </Link>

        {canManage && (
          <div className="mt-auto flex justify-end gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Edit playlist"
              onClick={() => onEdit(playlist)}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Delete playlist"
              onClick={() => onDelete(playlist)}
              className="text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
