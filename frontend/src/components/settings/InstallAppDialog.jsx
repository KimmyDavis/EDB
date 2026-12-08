"use client";

import {
  Download,
  Share,
  MoreVertical,
  PlusSquare,
  Monitor,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function InstallAppDialog({
  open,
  onOpenChange,
  canNativeInstall,
  triggerInstall,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Install EDB App</DialogTitle>
          <DialogDescription>
            Add this app to your home screen or desktop for quick access, even
            offline.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm text-foreground">
          {canNativeInstall && (
            <Button
              className="w-full bg-theme-gold hover:bg-theme-gold/70"
              onClick={() => {
                triggerInstall();
                onOpenChange(false);
              }}
            >
              <Download size={15} className="mr-2" />
              Install now
            </Button>
          )}

          <div className="rounded-lg border bg-muted/40 p-3 space-y-2">
            <p className="font-semibold flex items-center gap-2">
              <Monitor size={15} className="shrink-0" />
              Desktop (Chrome / Edge)
            </p>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground leading-relaxed">
              <li>
                Look for the <strong>install icon</strong> (
                <Monitor size={12} className="inline" />) in the address bar on
                the right side.
              </li>
              <li>
                Click it and select <strong>&quot;Install&quot;</strong>.
              </li>
              <li>
                Alternatively, open the browser <strong>menu ⋮</strong> →{" "}
                <strong>&quot;Save and share&quot;</strong> →{" "}
                <strong>&quot;Install EDB App&quot;</strong>.
              </li>
            </ol>
          </div>

          <div className="rounded-lg border bg-muted/40 p-3 space-y-2">
            <p className="font-semibold flex items-center gap-2">
              <Share size={15} className="shrink-0" />
              iPhone / iPad (Safari)
            </p>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground leading-relaxed">
              <li>
                Tap the <strong>Share</strong> button{" "}
                <Share size={12} className="inline" /> at the bottom of Safari.
              </li>
              <li>
                Scroll down and tap <strong>&quot;Add to Home Screen&quot;</strong>{" "}
                <PlusSquare size={12} className="inline" />.
              </li>
              <li>
                Tap <strong>&quot;Add&quot;</strong> in the top-right corner.
              </li>
            </ol>
          </div>

          <div className="rounded-lg border bg-muted/40 p-3 space-y-2">
            <p className="font-semibold flex items-center gap-2">
              <MoreVertical size={15} className="shrink-0" />
              Android (Samsung Internet / Firefox)
            </p>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground leading-relaxed">
              <li>
                Tap the <strong>menu</strong>{" "}
                <MoreVertical size={12} className="inline" /> button in your
                browser.
              </li>
              <li>
                Tap <strong>&quot;Add to Home Screen&quot;</strong> or{" "}
                <strong>&quot;Install App&quot;</strong>.
              </li>
              <li>Confirm when prompted.</li>
            </ol>
          </div>
        </div>

        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}
