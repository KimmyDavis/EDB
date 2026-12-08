"use client";

import { useState } from "react";
import { LoaderCircle, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import RequireRole from "@/lib/RequireRole";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ScriptureList from "@/components/scriptures/ScriptureList";
import ScriptureForm from "@/components/scriptures/ScriptureForm";
import { formatDisplayDate } from "@/lib/date";
import {
  useDeleteScriptureMutation,
  useQueryScripturesQuery,
} from "@/features/scriptures/scripturesApiSlice";

export default function ScripturesPage() {
  const { data, isLoading } = useQueryScripturesQuery();
  const [deleteScripture, { isLoading: isDeleting }] =
    useDeleteScriptureMutation();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const scriptures = data?.scriptures || [];

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (entry) => {
    setEditing(entry);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteScripture(pendingDelete._id).unwrap();
      toast.success("Entry deleted.");
      setPendingDelete(null);
    } catch (error) {
      toast.error(error?.data?.message || "Could not delete the entry.");
    }
  };

  return (
    <RequireRole
      requiredRole="liturgy"
      title="Scripture of the Day"
      description="You do not have permission to view this page."
    >
      <div className="mx-auto max-w-3xl p-6">
        <div className="mb-4 flex justify-end">
          <Button
            type="button"
            onClick={openAdd}
            className="flex items-center gap-2 bg-theme-gold hover:bg-theme-gold/90"
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>

        {isLoading ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <LoaderCircle className="h-6 w-6 animate-spin text-theme-gold" />
          </div>
        ) : (
          <ScriptureList
            scriptures={scriptures}
            onEdit={openEdit}
            onDelete={setPendingDelete}
          />
        )}

        {formOpen && (
          <ScriptureForm
            key={editing?._id || "new"}
            entry={editing}
            onClose={() => setFormOpen(false)}
          />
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
                Delete this entry?
              </DialogTitle>
              <DialogDescription className="text-slate-700">
                &ldquo;{pendingDelete?.scripture || "This scripture"}&rdquo;
                {pendingDelete?.date
                  ? ` scheduled for ${formatDisplayDate(pendingDelete.date)}`
                  : ""}{" "}
                will be removed. This cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="bg-transparent border-0 p-0 mt-2">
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
                {isDeleting ? (
                  <span className="flex items-center gap-2">
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Deleting...
                  </span>
                ) : (
                  "Delete"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </RequireRole>
  );
}
