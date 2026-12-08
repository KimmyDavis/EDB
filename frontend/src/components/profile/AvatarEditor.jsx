"use client";

import { useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { LoaderCircle, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authClient } from "@/lib/authClient";
import { uploadAvatarFromClient } from "@/lib/imageUploadClient";
import { getCroppedBlob } from "@/lib/imageCropper";
import ProfileAvatar from "./ProfileAvatar";

const OUTPUT_SIZE = 512;

export default function AvatarEditor({ user, onPreview, size = 96 }) {
  const pickerRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [open, setOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [areaPixels, setAreaPixels] = useState(null);

  useEffect(() => {
    return () => {
      if (imageSrc) URL.revokeObjectURL(imageSrc);
    };
  }, [imageSrc]);

  const openForFile = (file) => {
    if (!file) return;
    if (!file.type?.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    setImageSrc((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return URL.createObjectURL(file);
    });
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setAreaPixels(null);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setImageSrc((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return null;
    });
    setAreaPixels(null);
  };

  const handleSave = async () => {
    if (!imageSrc || !areaPixels) return;
    setUploading(true);
    try {
      const blob = await getCroppedBlob(imageSrc, areaPixels, {
        outputWidth: OUTPUT_SIZE,
        outputHeight: OUTPUT_SIZE,
        mimeType: "image/jpeg",
        quality: 0.9,
      });
      const file = new File([blob], "avatar.jpg", { type: "image/jpeg" });

      const result = await uploadAvatarFromClient({ file });
      const { error } = await authClient.updateUser({ image: result.url });

      if (error) {
        toast.error(error.message || "Could not save your photo.");
        return;
      }
      toast.success("Profile photo updated.");
      close();
    } catch (error) {
      toast.error(error.message || "Failed to update your photo.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="relative">
      <ProfileAvatar
        user={user}
        size={size}
        onClick={user?.image ? onPreview : undefined}
      />

      <input
        ref={pickerRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          openForFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => pickerRef.current?.click()}
        disabled={uploading}
        aria-label="Edit profile photo"
        className="absolute bottom-0 right-0 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-theme-gold text-white shadow ring-2 ring-white transition hover:bg-theme-gold/90 disabled:opacity-60"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next && !uploading) close();
        }}
      >
        <DialogContent className="max-w-11/12 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Crop photo (square)</DialogTitle>
          </DialogHeader>

          <div className="relative h-[50vh] w-full overflow-hidden rounded-lg bg-slate-900">
            {imageSrc && (
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                minZoom={1}
                maxZoom={3}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, pixels) => setAreaPixels(pixels)}
              />
            )}
            {uploading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 text-white">
                <LoaderCircle className="h-7 w-7 animate-spin" />
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={uploading}
              onClick={close}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={uploading || !areaPixels}
              onClick={handleSave}
              className="flex items-center gap-1"
            >
              {uploading && <LoaderCircle className="h-4 w-4 animate-spin" />}
              Save photo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
