"use client";

import { useState } from "react";
import { FlaskConical, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/authClient";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function MarkAsTestDialog({
  user,
  open,
  onOpenChange,
  onUpdated,
}) {
  const [isSaving, setIsSaving] = useState(false);
  const isTest = !!user?.test;
  const nextValue = !isTest;

  const handleConfirm = async () => {
    if (!user?.id) return;

    try {
      setIsSaving(true);
      const { error } = await authClient.admin.updateUser({
        userId: user.id,
        data: { test: nextValue },
      });

      if (error) {
        toast.error(error.message || "Could not update this account.");
        return;
      }

      toast.success(
        nextValue
          ? "Account marked as a test account."
          : "Test status removed.",
      );
      onUpdated?.(user.id, { test: nextValue });
      onOpenChange?.(false);
    } catch {
      toast.error("Something went wrong while updating this account.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isSaving) onOpenChange?.(next);
      }}
    >
      <DialogContent className="bg-theme-cream border border-theme-gold/40">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-900">
            <FlaskConical className="h-5 w-5 text-theme-gold" />
            {isTest ? "Remove test status?" : "Mark as test account?"}
          </DialogTitle>
          <DialogDescription className="text-slate-700">
            {isTest
              ? "This account will be treated as a real member again and included in the user statistics."
              : "Test accounts are excluded from the user statistics and listed in a separate table below the real users."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="bg-transparent border-0 p-0 mt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange?.(false)}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isSaving}
            className="bg-theme-gold hover:bg-theme-gold/90"
          >
            {isSaving ? (
              <span className="flex items-center gap-2">
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Saving...
              </span>
            ) : isTest ? (
              "Remove test status"
            ) : (
              "Mark as test"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
