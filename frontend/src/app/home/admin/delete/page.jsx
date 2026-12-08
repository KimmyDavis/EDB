"use client";

import { LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import AdminDeleteAccounts from "@/components/auth/AdminDeleteAccounts";
import useAdminUsers from "@/hooks/use-admin-users";

export default function AdminDeletePage() {
  const { users, isLoading, loadUsers, removeUser, currentUser } =
    useAdminUsers();

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-end">
        <Button
          type="button"
          onClick={loadUsers}
          disabled={isLoading}
          className="bg-theme-gold hover:bg-theme-gold/90"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Loading...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </span>
          )}
        </Button>
      </div>

      <AdminDeleteAccounts
        users={users}
        currentUserId={currentUser?.id}
        onUserRemoved={removeUser}
      />
    </div>
  );
}
