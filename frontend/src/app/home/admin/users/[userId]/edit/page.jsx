"use client";

import { useParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import useAdminUser from "@/hooks/use-admin-user";
import AdminUserEditForm from "@/components/admin/AdminUserEditForm";

export default function AdminUserEditPage() {
  const { userId } = useParams();
  const { user, isLoading, notFound } = useAdminUser(userId);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-6 w-6 animate-spin text-theme-gold" />
      </div>
    );
  }

  if (notFound || !user) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-6 text-center text-slate-700">
          This account could not be found.
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <AdminUserEditForm user={user} />
    </div>
  );
}
