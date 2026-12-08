"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import InstallAppCard from "@/components/settings/InstallAppCard";
import DeleteAccountCard from "@/components/settings/DeleteAccountCard";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl p-6">
      <div className="grid gap-4">
        <Card className="bg-[#fff7] border-theme-gold/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-slate-900">Install app</CardTitle>
          </CardHeader>
          <CardContent>
            <InstallAppCard />
          </CardContent>
        </Card>

        <Card className="bg-[#fff7] border-theme-gold/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-slate-900">Account</CardTitle>
          </CardHeader>
          <CardContent>
            <DeleteAccountCard />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
