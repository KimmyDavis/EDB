"use client";

import { useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import InstallAppDialog from "./InstallAppDialog";

export default function InstallAppCard() {
  const { isStandalone, canNativeInstall, triggerInstall } = usePwaInstall();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="space-y-3">
      {isStandalone ? (
        <p className="flex items-center gap-2 text-sm text-slate-700">
          <CheckCircle2 className="h-4 w-4 text-theme-gold" />
          The app is installed on this device.
        </p>
      ) : (
        <Button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="flex items-center gap-2 bg-theme-gold hover:bg-theme-gold/90"
        >
          <Download className="h-4 w-4" />
          Install App
        </Button>
      )}

      <InstallAppDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        canNativeInstall={canNativeInstall}
        triggerInstall={triggerInstall}
      />
    </div>
  );
}
