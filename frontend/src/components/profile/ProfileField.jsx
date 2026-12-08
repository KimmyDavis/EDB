"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export const FIELD_INPUT_CLASS =
  "dark:bg-background h-9 text-sm shadow-xs text-muted-foreground font-normal";

export default function ProfileField({
  id,
  label,
  hint,
  error,
  missing,
  className,
  children,
}) {
  return (
    <Field
      className={cn(
        "gap-1.5",
        missing && "rounded-md ring-2 ring-red-300",
        className,
      )}
    >
      <FieldLabel
        htmlFor={id}
        className="text-sm text-muted-foreground font-normal"
      >
        {label}
        {hint ? <i>{hint}</i> : null}
      </FieldLabel>
      {children}
      {error ? <p className="text-red-500 text-sm">{error}</p> : null}
    </Field>
  );
}
