"use client";

import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useIsMobile } from "@/hooks/use-mobile";
import { getUserRole } from "@/lib/admin-user-rules";
import { formatDateOfBirth } from "@/lib/date-of-birth";

const getStatus = (user) => {
  if (user?.banned) {
    return { label: "Banned", className: "bg-red-100 text-red-700" };
  }
  if (!user?.verified) {
    return { label: "Pending", className: "bg-theme-cream/50 text-slate-900" };
  }
  return { label: "Verified", className: "bg-theme-gold/15 text-theme-gold" };
};

const StatusBadge = ({ user }) => {
  const status = getStatus(user);
  return (
    <Badge variant="outline" className={status.className}>
      {status.label}
    </Badge>
  );
};

const RoleBadge = ({ user }) => (
  <Badge variant="outline" className="capitalize border-theme-gold/40">
    {getUserRole(user)}
  </Badge>
);

export default function UsersTableView({
  users = [],
  emptyLabel = "No users found.",
}) {
  const router = useRouter();
  const isMobile = useIsMobile();
  const openUser = (id) => router.push(`/home/admin/users/${id}`);

  if (users.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-6 text-center text-slate-700">
        {emptyLabel}
      </div>
    );
  }

  if (isMobile) {
    return (
      <div className="space-y-2">
        {users.map((user) => (
          <button
            key={user.id}
            type="button"
            onClick={() => openUser(user.id)}
            className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-left"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-900">
                {user?.name || user?.username || "Unnamed user"}
              </p>
              <p className="truncate text-xs text-slate-600">
                {formatDateOfBirth(user?.dateOfBirth) || "No date of birth"}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <RoleBadge user={user} />
                <StatusBadge user={user} />
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
          </button>
        ))}
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Full name</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Date of birth</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Email</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow
            key={user.id}
            onClick={() => openUser(user.id)}
            className="cursor-pointer"
          >
            <TableCell className="font-medium text-slate-900">
              {user?.name || user?.username || "Unnamed user"}
            </TableCell>
            <TableCell>
              <RoleBadge user={user} />
            </TableCell>
            <TableCell className="text-slate-700">
              {formatDateOfBirth(user?.dateOfBirth) || "—"}
            </TableCell>
            <TableCell>
              <StatusBadge user={user} />
            </TableCell>
            <TableCell className="text-slate-700">
              {user?.email || "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
