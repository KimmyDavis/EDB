"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import QRCode from "react-qr-code";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function PlaylistShare({ playlistId, className, iconOnly = false }) {
  const [open, setOpen] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/home/playlists/${playlistId}`
      : `https://example.com/home/playlists/${playlistId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Playlist link copied to clipboard");
    } catch {
      toast.error("Could not copy the playlist link");
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size={iconOnly ? "icon-sm" : "sm"}
        onClick={() => setOpen(true)}
        className={"flex items-center gap-1 " + className}
      >
        <Share2 size={16} />
        {!iconOnly && "Share"}
        {iconOnly && <span className="sr-only">Share playlist</span>}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-[#fff9] supports-backdrop-filter:backdrop-blur-sm">
          <DialogHeader>
            <DialogTitle>Share Playlist</DialogTitle>
            <DialogDescription>
              Scan this QR code or copy the link below to share this playlist.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-4 py-2">
            <div className="rounded-lg bg-white p-3 ring-1 ring-slate-200">
              <QRCode value={shareUrl} size={180} />
            </div>
            <p className="break-all text-center text-xs text-slate-700">
              {shareUrl}
            </p>
            <Button onClick={handleCopy}>Copy link</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
