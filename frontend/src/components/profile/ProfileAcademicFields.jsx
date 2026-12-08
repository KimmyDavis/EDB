"use client";

import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fromPickerDate, toPickerDate } from "@/lib/date-of-birth";
import ProfileField, { FIELD_INPUT_CLASS } from "./ProfileField";

export default function ProfileAcademicFields({
  formData,
  errors,
  isFieldMissing,
  handleChange,
}) {
  return (
    <>
      <ProfileField
        id="course"
        label="Course"
        missing={isFieldMissing("course")}
        error={errors.course}
      >
        <Input
          id="course"
          type="text"
          value={formData.course}
          onChange={(event) => handleChange("course", event.target.value)}
          className={FIELD_INPUT_CLASS}
        />
      </ProfileField>

      <ProfileField
        id="language"
        label="Language"
        missing={isFieldMissing("language")}
        error={errors.language}
      >
        <Select
          value={formData.language}
          onValueChange={(value) => handleChange("language", value)}
        >
          <SelectTrigger className={FIELD_INPUT_CLASS}>
            <SelectValue placeholder="Select language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="french">French</SelectItem>
            <SelectItem value="english">English</SelectItem>
            <SelectItem value="portugais">Portuguese</SelectItem>
          </SelectContent>
        </Select>
      </ProfileField>

      <ProfileField
        id="dateOfBirth"
        label="Date of birth"
        missing={isFieldMissing("dateOfBirth")}
        error={errors.dateOfBirth}
      >
        <div className="scale-90 origin-top-left">
          <Calendar
            key={formData.dateOfBirth ? "dob-set" : "dob-empty"}
            mode="single"
            selected={toPickerDate(formData.dateOfBirth)}
            onSelect={(value) =>
              handleChange("dateOfBirth", fromPickerDate(value))
            }
            captionLayout="dropdown"
            defaultMonth={toPickerDate(formData.dateOfBirth)}
            className="rounded-lg border max-w-80 w-full"
          />
        </div>
      </ProfileField>
    </>
  );
}
