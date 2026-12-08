"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ProfileField, { FIELD_INPUT_CLASS } from "./ProfileField";

const STATUS_FIELDS = [
  { key: "verified", label: "Verified" },
  { key: "left", label: "Left" },
  { key: "deleted", label: "Deleted" },
];

export default function ProfileStatusFields({ formData, handleChange }) {
  return (
    <>
      {STATUS_FIELDS.map(({ key, label }) => (
        <ProfileField key={key} id={key} label={label}>
          <Select
            value={formData[key] ? "true" : "false"}
            onValueChange={(value) => handleChange(key, value === "true")}
          >
            <SelectTrigger className={FIELD_INPUT_CLASS}>
              <SelectValue placeholder={label} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">Yes</SelectItem>
              <SelectItem value="false">No</SelectItem>
            </SelectContent>
          </Select>
        </ProfileField>
      ))}
    </>
  );
}
