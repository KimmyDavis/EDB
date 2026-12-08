"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/authClient";
import { canAccessRole } from "@/lib/roles";
import AppBootScreen from "@/components/AppBootScreen";

export default function AdminLayout({ children }) {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  const hasAccess = canAccessRole(data?.user?.role, "admin");

  useEffect(() => {
    if (isPending) return;
    if (!hasAccess) router.replace("/home");
  }, [isPending, hasAccess, router]);

  if (isPending) {
    return <AppBootScreen />;
  }

  if (!hasAccess) return null;

  return <>{children}</>;
}
