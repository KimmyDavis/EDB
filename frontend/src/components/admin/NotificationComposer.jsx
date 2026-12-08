"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { uploadImageFromClient } from "@/lib/imageUploadClient";

const MAX_SIZE = 2 * 1024 * 1024;
const OUTPUT_WIDTH = 1200;

export default function NotificationComposer({ onUploaded, value, onChange }) {
  const pickerRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type?.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }

    setUploading(true);
    try {
      const result = await uploadImageFromClient({
        file,
        maxSize: MAX_SIZE,
        folder: "notificationsImages",
        crop: { width: OUTPUT_WIDTH },
      });
      onChange?.(result.url);
      onUploaded?.(result);
      toast.success("Image uploaded.");
    } catch (error) {
      toast.error(error.message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative overflow-hidden rounded-lg border border-slate-300 bg-slate-100">
          <Image
            src={value}
            alt="Notification image preview"
            width={1200}
            height={675}
            unoptimized
            className="h-auto max-h-64 w-full object-contain"
          />
          <button
            type="button"
            onClick={() => onChange?.("")}
            aria-label="Remove image"
            className="absolute right-2 top-2 rounded-full bg-black/50 p-1 text-white transition hover:bg-black/70"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="flex h-32 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white/60 text-slate-400">
          <ImagePlus className="h-6 w-6" />
          <span className="text-xs">Optional image</span>
        </div>
      )}

      <input
        ref={pickerRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onClick={() => pickerRef.current?.click()}
        className="flex items-center gap-1"
      >
        {uploading ? (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        ) : (
          <ImagePlus className="h-4 w-4" />
        )}
        {value ? "Replace image" : "Add image"}
      </Button>
    </div>
  );
}
