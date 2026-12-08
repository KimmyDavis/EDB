"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/authClient";

export default function useAdminUser(userId) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const loadUser = useCallback(async () => {
    if (!userId) return;

    try {
      setIsLoading(true);
      setNotFound(false);
      const { data, error } = await authClient.admin.getUser({
        query: { id: userId },
      });

      if (error) {
        setNotFound(true);
        setUser(null);
        return;
      }

      setUser(data?.user ?? data ?? null);
    } catch {
      toast.error("Something went wrong while loading the user.");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return { user, isLoading, notFound, loadUser };
}
