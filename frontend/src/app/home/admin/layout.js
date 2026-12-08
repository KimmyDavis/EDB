"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/authClient";
import { canAccessRole } from "@/lib/roles";

export default function AdminLayout({ children }) {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  const hasAccess = canAccessRole(data?.user?.role, "admin");

  useEffect(() => {
    if (isPending) return;
    if (!hasAccess) router.replace("/home");
  }, [isPending, hasAccess, router]);

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="loader from-css" />
      </div>
    );
  }

  if (!hasAccess) return null;

  return <>{children}</>;
}
