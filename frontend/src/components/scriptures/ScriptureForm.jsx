"use client";

import { useState } from "react";
import { BookOpen, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FIELD_INPUT_CLASS } from "@/components/profile/ProfileField";
import { formatDisplayDate } from "@/lib/date";
import { fromPickerDate, toPickerDate } from "@/lib/date-of-birth";
import {
  useCreateScriptureMutation,
  useUpdateScriptureMutation,
} from "@/features/scriptures/scripturesApiSlice";

const buildInitial = (entry) =>
  entry
    ? {
        scripture: entry.scripture || "",
        body: entry.body || "",
        devotional: entry.devotional || "",
        date: toPickerDate(entry.date) || "",
      }
    : { scripture: "", body: "", devotional: "", date: "" };

export default function ScriptureForm({ entry, onClose }) {
  const [form, setForm] = useState(() => buildInitial(entry));
  const [errors, setErrors] = useState({});
  const [createScripture, { isLoading: isCreating }] =
    useCreateScriptureMutation();
  const [updateScripture, { isLoading: isUpdating }] =
    useUpdateScriptureMutation();
  const isSaving = isCreating || isUpdating;
  const isEditing = Boolean(entry?._id);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSubmit = async () => {
    const nextErrors = {};
    if (!form.scripture.trim()) {
      nextErrors.scripture = "A scripture reference is required.";
    }
    if (!form.date) {
      nextErrors.date = "A date is required.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      date: form.date.toISOString(),
      scripture: form.scripture.trim(),
      body: form.body.trim(),
      devotional: form.devotional.trim(),
    };

    try {
      if (isEditing) {
        await updateScripture({ id: entry._id, ...payload }).unwrap();
        toast.success("Entry updated.");
      } else {
        await createScripture(payload).unwrap();
        toast.success("Entry added.");
      }
      onClose();
    } catch (error) {
      toast.error(error?.data?.message || "Could not save the entry.");
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!isSaving && !next) onClose();
      }}
    >
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md max-h-[90vh] overflow-y-auto bg-theme-cream border border-theme-gold/40">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl text-slate-900">
            <BookOpen className="h-5 w-5 text-theme-gold" />
            {isEditing ? "Edit scripture" : "Add scripture"}
          </DialogTitle>
          <DialogDescription className="text-slate-700">
            Schedule a scripture for a day. It is sent as a notification that
            morning.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <Field className="gap-1.5" data-invalid={!!errors.date}>
            <FieldLabel className="text-sm text-slate-800 font-normal">
              Day *
            </FieldLabel>
            <p className="text-sm text-slate-600">
              {form.date
                ? formatDisplayDate(form.date)
                : "No date selected yet"}
            </p>
            <div className="origin-top-left scale-75 -mb-16">
              <Calendar
                key={form.date ? "date-set" : "date-empty"}
                mode="single"
                selected={form.date ? toPickerDate(form.date) : undefined}
                onSelect={(value) =>
                  handleChange("date", fromPickerDate(value))
                }
                captionLayout="dropdown"
                defaultMonth={form.date ? toPickerDate(form.date) : undefined}
                className="rounded-lg border max-w-80 w-full"
              />
            </div>
            {errors.date && (
              <p className="text-red-500 text-sm">{errors.date}</p>
            )}
          </Field>

          <Field className="gap-1.5" data-invalid={!!errors.scripture}>
            <FieldLabel
              htmlFor="scripture-ref"
              className="text-sm text-slate-800 font-normal"
            >
              Scripture *
            </FieldLabel>
            <Input
              id="scripture-ref"
              value={form.scripture}
              onChange={(event) =>
                handleChange("scripture", event.target.value)
              }
              placeholder="e.g. John 3:16"
              className={FIELD_INPUT_CLASS}
            />
            {errors.scripture && (
              <p className="text-red-500 text-sm">{errors.scripture}</p>
            )}
          </Field>

          <Field className="gap-1.5">
            <FieldLabel
              htmlFor="scripture-body"
              className="text-sm text-slate-800 font-normal"
            >
              Passage
            </FieldLabel>
            <Textarea
              id="scripture-body"
              value={form.body}
              onChange={(event) => handleChange("body", event.target.value)}
              placeholder="The passage text..."
              rows={4}
              className="dark:bg-background text-sm shadow-xs text-slate-800 font-normal"
            />
          </Field>

          <Field className="gap-1.5">
            <FieldLabel
              htmlFor="scripture-devotional"
              className="text-sm text-slate-800 font-normal"
            >
              Devotional
            </FieldLabel>
            <Textarea
              id="scripture-devotional"
              value={form.devotional}
              onChange={(event) =>
                handleChange("devotional", event.target.value)
              }
              placeholder="A short reflection..."
              rows={4}
              className="dark:bg-background text-sm shadow-xs text-slate-800 font-normal"
            />
          </Field>
        </div>

        <DialogFooter className="bg-transparent border-0 p-0 mt-2 flex flex-row justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={onClose}
            className="h-11 px-5"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isSaving}
            onClick={handleSubmit}
            className="h-11 px-5 bg-theme-gold hover:bg-theme-gold/90"
          >
            {isSaving ? (
              <span className="flex items-center gap-2">
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Saving...
              </span>
            ) : (
              "Save"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
