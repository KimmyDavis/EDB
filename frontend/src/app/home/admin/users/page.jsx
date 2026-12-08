"use client";

import useAdminUsers from "@/hooks/use-admin-users";
import AdminUsersStats from "@/components/admin/AdminUsersStats";
import AdminUsersTable from "@/components/admin/AdminUsersTable";

export default function AdminUsersPage() {
  const { users } = useAdminUsers();

  return (
    <div className="p-6">
      <AdminUsersStats users={users} />
      <AdminUsersTable users={users} />
    </div>
  );
}
