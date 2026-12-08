"use client";

import { useMemo, useState } from "react";
import { FlaskConical } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { isTestAccount } from "@/lib/admin-user-rules";
import UsersTableView from "./UsersTableView";

export default function AdminUsersTable({ users = [] }) {
  const [search, setSearch] = useState("");

  const { real, test } = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = (users || []).filter((user) => {
      if (!term) return true;
      const name = (user?.name || "").toLowerCase();
      const username = (user?.username || "").toLowerCase();
      const email = (user?.email || "").toLowerCase();
      return (
        name.includes(term) || username.includes(term) || email.includes(term)
      );
    });

    return {
      real: filtered.filter((user) => !isTestAccount(user)),
      test: filtered.filter(isTestAccount),
    };
  }, [users, search]);

  return (
    <Card className="bg-[#fff7] border-theme-gold/40 p-4 gap-4">
      <Input
        type="text"
        placeholder="Search by name, username, or email"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="max-w-md"
      />

      <UsersTableView
        users={real}
        emptyLabel="No users found with that search."
      />

      {test.length > 0 && (
        <div className="mt-2 space-y-2 border-t border-theme-gold/30 pt-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <FlaskConical className="h-4 w-4 text-theme-gold" />
            Test accounts
          </h2>
          <UsersTableView users={test} emptyLabel="No test accounts." />
        </div>
      )}
    </Card>
  );
}
