"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getUserRole } from "@/lib/admin-user-rules";
import { formatDateOfBirth, getDateOfBirthParts } from "@/lib/date-of-birth";

const getBirthdayDay = (user) => {
  const parts = getDateOfBirthParts(user?.dateOfBirth);
  if (parts) return parts.day;
  if (typeof user?.birthdate === "string") {
    const day = Number(user.birthdate.split("/")[0]);
    if (Number.isInteger(day) && day > 0) return day;
  }
  return 999;
};

const displayDateOfBirth = (user) => {
  if (user?.dateOfBirth) return formatDateOfBirth(user.dateOfBirth);
  if (user?.birthdate) return user.birthdate;
  return "—";
};

export default function BirthdaysList({ users = [] }) {
  const sorted = [...users].sort(
    (a, b) => getBirthdayDay(a) - getBirthdayDay(b),
  );

  return (
    <Card className="bg-[#fff7] border-theme-gold/40 p-4 gap-4">
      {sorted.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-6 text-center text-slate-700">
          No birthdays this month.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Full name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Date of birth</TableHead>
              <TableHead>Phone</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((user) => (
              <TableRow key={user.id || user._id}>
                <TableCell className="font-medium text-slate-900">
                  {user?.name || user?.username || "Unnamed user"}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className="capitalize border-theme-gold/40"
                  >
                    {getUserRole(user)}
                  </Badge>
                </TableCell>
                <TableCell className="text-slate-700">
                  {displayDateOfBirth(user)}
                </TableCell>
                <TableCell className="text-slate-700">
                  {user?.phone || "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
