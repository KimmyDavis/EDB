"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getUserRole } from "@/lib/admin-user-rules";
import { formatDateOfBirth } from "@/lib/date-of-birth";

const Row = ({ label, children }) => (
  <div className="flex flex-col gap-0.5">
    <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {label}
    </span>
    <span className="text-sm text-slate-900">{children || "—"}</span>
  </div>
);

const Section = ({ title, children }) => (
  <Card className="bg-[#fff7] border-theme-gold/40">
    <CardHeader className="pb-3">
      <CardTitle className="text-slate-900">{title}</CardTitle>
    </CardHeader>
    <CardContent className="grid gap-4 sm:grid-cols-2">{children}</CardContent>
  </Card>
);

export default function ProfileInfoGrid({ user }) {
  if (!user) return null;

  const genderLabel =
    user.gender === "m" ? "Male" : user.gender === "f" ? "Female" : "";

  return (
    <div className="grid gap-4">
      <Section title="Identity">
        <Row label="Full name">{user.name || user.username}</Row>
        <Row label="Email">{user.email}</Row>
        <Row label="Username">{user.username}</Row>
        <Row label="Gender">{genderLabel}</Row>
        <Row label="Role">
          <Badge variant="outline" className="capitalize border-theme-gold/40">
            {getUserRole(user)}
          </Badge>
        </Row>
      </Section>

      <Section title="Contact">
        <Row label="Phone">{user.phone}</Row>
        <Row label="Country">
          <span className="capitalize">{user.country}</span>
        </Row>
      </Section>

      <Section title="Documents">
        <Row label="Matricule">{user.matricule}</Row>
        <Row label="Passport">{user.passport}</Row>
        <Row label="Algerian ID">{user.algerianId}</Row>
      </Section>

      <Section title="Academic">
        <Row label="Course">{user.course}</Row>
        <Row label="Language">
          <span className="capitalize">{user.language}</span>
        </Row>
        <Row label="Date of birth">
          {formatDateOfBirth(user.dateOfBirth)}
        </Row>
      </Section>
    </div>
  );
}
