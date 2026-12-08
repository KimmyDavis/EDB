"use client";

import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function DeleteAccountCard() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-700">
        Permanently remove your account and all related data.
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={() => toast.info("Coming soon.")}
        className="flex items-center gap-2 border-destructive/40 text-destructive hover:bg-destructive/10"
      >
        <Trash2 className="h-4 w-4" />
        Delete account
      </Button>
    </div>
  );
}
