"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, FlaskConical, LoaderCircle, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/authClient";
import useAdminUser from "@/hooks/use-admin-user";
import AdminUserDetails from "@/components/admin/AdminUserDetails";
import MarkAsTestDialog from "@/components/admin/MarkAsTestDialog";

export default function AdminUserDetailPage() {
  const { userId } = useParams();
  const router = useRouter();
  const { user, isLoading, notFound, loadUser } = useAdminUser(userId);
  const { data: sessionData } = authClient.useSession();
  const isOwnAccount = sessionData?.user?.id === userId;
  const [isTestDialogOpen, setIsTestDialogOpen] = useState(false);

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.push("/home/admin/users")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </div>
        {user && !isOwnAccount && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsTestDialogOpen(true)}
              className="gap-2"
            >
              <FlaskConical className="h-4 w-4" />
              {user.test ? "Remove test status" : "Mark as test"}
            </Button>
            <Button
              type="button"
              className="bg-theme-gold hover:bg-theme-gold/90"
              onClick={() => router.push(`/home/admin/users/${userId}/edit`)}
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <LoaderCircle className="h-6 w-6 animate-spin text-theme-gold" />
        </div>
      ) : notFound || !user ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-6 text-center text-slate-700">
          This account could not be found.
        </div>
      ) : (
        <AdminUserDetails user={user} />
      )}

      <MarkAsTestDialog
        user={user}
        open={isTestDialogOpen}
        onOpenChange={setIsTestDialogOpen}
        onUpdated={loadUser}
      />
    </div>
  );
}
