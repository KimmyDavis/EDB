"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getUserRole } from "@/lib/admin-user-rules";
import { formatDateOfBirth } from "@/lib/date-of-birth";

const DetailRow = ({ label, children }) => (
  <div className="flex flex-col gap-0.5">
    <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {label}
    </span>
    <span className="text-sm text-slate-900">{children || "—"}</span>
  </div>
);

const DetailSection = ({ title, children }) => (
  <Card className="bg-[#fff7] border-theme-gold/40">
    <CardHeader className="pb-3">
      <CardTitle className="text-slate-900">{title}</CardTitle>
    </CardHeader>
    <CardContent className="grid gap-4 sm:grid-cols-2">{children}</CardContent>
  </Card>
);

const formatTimestamp = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const yesNo = (value) => (value ? "Yes" : "No");

export default function AdminUserDetails({ user }) {
  if (!user) return null;

  const genderLabel =
    user.gender === "m" ? "Male" : user.gender === "f" ? "Female" : "";

  return (
    <div className="grid gap-4">
      <DetailSection title="Identity">
        <DetailRow label="Full name">
          {user.name || user.username}
        </DetailRow>
        <DetailRow label="Email">{user.email}</DetailRow>
        <DetailRow label="Username">{user.username}</DetailRow>
        <DetailRow label="Gender">{genderLabel}</DetailRow>
        <DetailRow label="Role">
          <Badge variant="outline" className="capitalize border-theme-gold/40">
            {getUserRole(user)}
          </Badge>
        </DetailRow>
      </DetailSection>

      <DetailSection title="Contact">
        <DetailRow label="Phone">{user.phone}</DetailRow>
        <DetailRow label="Country">
          <span className="capitalize">{user.country}</span>
        </DetailRow>
      </DetailSection>

      <DetailSection title="Documents">
        <DetailRow label="Matricule">{user.matricule}</DetailRow>
        <DetailRow label="Passport">{user.passport}</DetailRow>
        <DetailRow label="Algerian ID">{user.algerianId}</DetailRow>
      </DetailSection>

      <DetailSection title="Academic">
        <DetailRow label="Course">{user.course}</DetailRow>
        <DetailRow label="Language">
          <span className="capitalize">{user.language}</span>
        </DetailRow>
        <DetailRow label="Date of birth">
          {formatDateOfBirth(user.dateOfBirth)}
        </DetailRow>
      </DetailSection>

      <DetailSection title="Status">
        <DetailRow label="Verified">{yesNo(user.verified)}</DetailRow>
        <DetailRow label="Email verified">
          {yesNo(user.emailVerified)}
        </DetailRow>
        <DetailRow label="Banned">
          {user.banned ? user.banReason || "Yes" : "No"}
        </DetailRow>
        <DetailRow label="Left">{yesNo(user.left)}</DetailRow>
        <DetailRow label="Deleted">{yesNo(user.deleted)}</DetailRow>
        <DetailRow label="Test account">{yesNo(user.test)}</DetailRow>
        <DetailRow label="Last edited by">
          <span className="capitalize">{user.lastEditedBy || "—"}</span>
        </DetailRow>
        <DetailRow label="Created">{formatTimestamp(user.createdAt)}</DetailRow>
        <DetailRow label="Updated">{formatTimestamp(user.updatedAt)}</DetailRow>
      </DetailSection>
    </div>
  );
}
