"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ProfileField, { FIELD_INPUT_CLASS } from "./ProfileField";

export default function ProfileIdentityFields({
  formData,
  errors,
  isFieldMissing,
  handleChange,
  emailDisabled = true,
}) {
  return (
    <>
      <ProfileField
        id="name"
        label="Full Name"
        missing={isFieldMissing("name")}
        error={errors.name}
      >
        <Input
          id="name"
          type="text"
          value={formData.name}
          onChange={(event) => handleChange("name", event.target.value)}
          className={FIELD_INPUT_CLASS}
        />
      </ProfileField>

      <ProfileField
        id="email"
        label="Email"
        hint={emailDisabled ? " (currently not editable)" : null}
        missing={isFieldMissing("email")}
        error={errors.email}
      >
        <Input
          id="email"
          type="email"
          disabled={emailDisabled}
          value={formData.email}
          onChange={(event) => handleChange("email", event.target.value)}
          className={FIELD_INPUT_CLASS}
        />
      </ProfileField>

      <ProfileField
        id="username"
        label="Username (no spaces)"
        missing={isFieldMissing("username")}
        error={errors.username}
      >
        <Input
          id="username"
          type="text"
          value={formData.username}
          onChange={(event) =>
            handleChange("username", event.target.value.replaceAll(" ", ""))
          }
          className={FIELD_INPUT_CLASS}
        />
      </ProfileField>

      <ProfileField
        id="gender"
        label="Gender"
        missing={isFieldMissing("gender")}
        error={errors.gender}
      >
        <Select
          value={formData.gender}
          onValueChange={(value) => handleChange("gender", value)}
        >
          <SelectTrigger className={FIELD_INPUT_CLASS}>
            <SelectValue placeholder="Select gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="m">Male</SelectItem>
            <SelectItem value="f">Female</SelectItem>
          </SelectContent>
        </Select>
      </ProfileField>
    </>
  );
}
