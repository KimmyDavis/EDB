"use client";

import Link from "next/link";
import { CheckCircle2, Pencil } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import {
  REQUIRED_PROFILE_INFO_FIELDS,
} from "@/constants/required-profile-info";
import { cn } from "@/lib/utils";

const FIELD_LABELS = {
  phone: "Phone",
  matricule: "Matricule",
  passport: "Passport",
  algerianId: "Algerian ID",
  country: "Country",
  dateOfBirth: "Date of birth",
  course: "Course",
  language: "Language",
  gender: "Gender",
};

export default function ProfileMissingFields({ user }) {
  const isMissing = (field) => {
    if (field === "dateOfBirth") return !user?.dateOfBirth && !user?.birthdate;
    return !user?.[field];
  };
  const missing = REQUIRED_PROFILE_INFO_FIELDS.filter(isMissing);
  const isComplete = missing.length === 0;

  return (
    <Card className="bg-[#fff7] border-theme-gold/40">
      <CardHeader className="pb-3">
        <CardTitle className="text-slate-900">Missing information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {isComplete ? (
          <p className="flex items-center gap-2 text-sm text-slate-700">
            <CheckCircle2 className="h-4 w-4 text-theme-gold" />
            Your profile is complete.
          </p>
        ) : (
          missing.map((field) => (
            <div
              key={field}
              className="flex items-center justify-between gap-2 rounded-lg border border-theme-gold/25 bg-white/70 px-3 py-2"
            >
              <span className="text-sm text-slate-900">
                {FIELD_LABELS[field] || field}
              </span>
              <Link
                href="/auth/edit-profile"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Link>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
