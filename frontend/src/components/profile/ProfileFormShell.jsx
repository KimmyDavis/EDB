"use client";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ProfileFormShell({
  title,
  missingFields = [],
  aside,
  lastUpdated,
  isSaving,
  isFormValid,
  onCancel,
  onSave,
  children,
}) {
  return (
    <Card className="p-0 max-w-3xl w-full gap-0 bg-[#fff7]">
      <CardHeader className="gap-6 px-6 pt-4 border-b border-theme-gold pb-4">
        <div className="flex flex-col gap-2">
          <h2 className="text-base font-medium text-card-foreground">{title}</h2>
          <p
            className={`text-xs font-medium bg-[#fff3] p-2 rounded ${
              missingFields.length ? "text-red-600" : "text-theme-gold"
            }`}
          >
            {missingFields.length
              ? `* Missing fields: ${missingFields
                  .map((field) => field.label)
                  .join(", ")}`
              : "* All required fields are complete"}
          </p>
        </div>
      </CardHeader>

      <CardContent className="py-4 px-6">
        <div className="flex sm:flex-row flex-col gap-6">
          <div
            className={
              aside
                ? "max-w-md w-full md:pe-10 sm:border-e border-theme-gold sm:order-first order-last"
                : "w-full"
            }
          >
            <form className="flex flex-col gap-6" onSubmit={onSave}>
              <fieldset className="flex flex-col gap-4 *:bg-[#fff5] *:p-2 *:rounded-md disabled:opacity-70">
                {children}
              </fieldset>
            </form>
          </div>
          {aside}
        </div>
      </CardContent>

      <CardFooter className="[.border-t]:pt-5 py-5 px-6 border-t border-border flex sm:flex-row flex-col justify-between sm:items-center items-start gap-5 bg-[#fffa]">
        <p className="text-sm font-normal w-full text-theme-gold">
          Last updated: {lastUpdated || "Never"}
        </p>
        <div className="flex gap-3 items-center w-full justify-end">
          <Button
            variant="outline"
            onClick={onCancel}
            className="rounded-lg cursor-pointer h-9 shadow-xs bg-red-100"
          >
            Cancel
          </Button>
          <Button
            onClick={onSave}
            disabled={!isFormValid || isSaving}
            className="rounded-lg cursor-pointer h-9 hover:bg-primary/80 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
