"use client";

import { useState } from "react";
import { LoaderCircle, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { eventsApiSlice } from "@/features/events/eventsApiSlice";
import FootageLinkIcon from "./FootageLinkIcon";

export default function EventFootageField({ eventId, footage = [] }) {
  const [links, setLinks] = useState(() =>
    Array.isArray(footage) ? footage.filter(Boolean) : [],
  );
  const [draft, setDraft] = useState("");
  const [updateEvent, { isLoading: isSaving }] =
    eventsApiSlice.useUpdateEventMutation();

  const addLink = () => {
    const url = draft.trim();
    if (!url) return;
    if (links.includes(url)) {
      toast.error("That link is already added.");
      return;
    }
    setLinks((prev) => [...prev, url]);
    setDraft("");
  };

  const removeLink = (url) => {
    setLinks((prev) => prev.filter((link) => link !== url));
  };

  const save = async () => {
    try {
      await updateEvent({ id: eventId, footage: links }).unwrap();
      toast.success("Footage links saved.");
    } catch (error) {
      toast.error(error?.data?.message || "Could not save footage links.");
    }
  };

  return (
    <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
      <p className="font-semibold text-slate-700">Footage</p>

      <div className="flex flex-wrap gap-2">
        {links.length === 0 && (
          <p className="text-sm text-slate-500">No footage links yet.</p>
        )}
        {links.map((url) => (
          <span
            key={url}
            className="flex max-w-full items-center gap-2 rounded-full border border-theme-gold/40 bg-white/70 px-3 py-1 text-sm text-slate-800"
          >
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-w-0 items-center gap-1.5 hover:underline"
            >
              <FootageLinkIcon
                url={url}
                className="h-4 w-4 shrink-0 text-theme-gold"
              />
              <span className="max-w-[14rem] truncate">{url}</span>
            </a>
            <button
              type="button"
              onClick={() => removeLink(url)}
              aria-label="Remove link"
              className="shrink-0 text-slate-400 transition hover:text-red-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addLink();
            }
          }}
          placeholder="Paste a Google Photos or Telegram link"
          className="max-w-md"
        />
        <Button
          type="button"
          variant="outline"
          onClick={addLink}
          className="flex items-center gap-1"
        >
          <Plus className="h-4 w-4" />
          Add link
        </Button>
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          onClick={save}
          disabled={isSaving}
          className="bg-theme-gold hover:bg-theme-gold/90"
        >
          {isSaving ? (
            <span className="flex items-center gap-2">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Saving...
            </span>
          ) : (
            "Save footage"
          )}
        </Button>
      </div>
    </div>
  );
}
