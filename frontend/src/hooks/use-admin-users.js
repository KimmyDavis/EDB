"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/authClient";

export default function useAdminUsers({ excludeCurrentUser = false } = {}) {
  const { data: sessionData, isPending } = authClient.useSession();
  const currentUser = sessionData?.user;
  const isAdmin = currentUser?.role === "admin";

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    if (!isAdmin) return;

    try {
      setIsLoading(true);
      const { data, error } = await authClient.admin.listUsers({
        query: {
          limit: 300,
          sortBy: "createdAt",
          sortDirection: "desc",
        },
      });

      if (error) {
        toast.error(error.message || "Could not load user accounts.");
        return;
      }

      let list = data?.users || [];
      if (excludeCurrentUser) {
        list = list.filter((user) => user?.id !== currentUser?.id);
      }
      setUsers(list);
    } catch {
      toast.error("Something went wrong while loading users.");
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, excludeCurrentUser, currentUser?.id]);

  useEffect(() => {
    if (!isAdmin) return;
    loadUsers();
  }, [isAdmin, loadUsers]);

  const patchUser = useCallback((userId, patch) => {
    setUsers((prev) =>
      prev.map((user) => (user?.id === userId ? { ...user, ...patch } : user)),
    );
  }, []);

  const removeUser = useCallback((userId) => {
    setUsers((prev) => prev.filter((user) => user?.id !== userId));
  }, []);

  return {
    users,
    setUsers,
    isLoading,
    loadUsers,
    patchUser,
    removeUser,
    currentUser,
    isAdmin,
    isPending,
  };
}
