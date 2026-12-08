"use client";

import { getNames } from "country-list";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ProfileField, { FIELD_INPUT_CLASS } from "./ProfileField";

const countries = getNames();

export default function ProfileDocumentFields({
  formData,
  errors,
  isFieldMissing,
  handleChange,
}) {
  return (
    <>
      <ProfileField
        id="phone"
        label="Phone (whatsapp)"
        missing={isFieldMissing("phone")}
        error={errors.phone}
      >
        <Input
          id="phone"
          type="tel"
          value={formData.phone}
          onChange={(event) => handleChange("phone", event.target.value)}
          className={FIELD_INPUT_CLASS}
        />
      </ProfileField>

      <ProfileField
        id="passport"
        label="Passport number"
        missing={isFieldMissing("passport")}
        error={errors.passport}
      >
        <Input
          id="passport"
          type="text"
          value={formData.passport}
          onChange={(event) => handleChange("passport", event.target.value)}
          className={FIELD_INPUT_CLASS}
        />
      </ProfileField>

      <ProfileField
        id="matricule"
        label="Matricule number"
        missing={isFieldMissing("matricule")}
        error={errors.matricule}
      >
        <Input
          id="matricule"
          type="text"
          value={formData.matricule}
          onChange={(event) => handleChange("matricule", event.target.value)}
          className={FIELD_INPUT_CLASS}
        />
      </ProfileField>

      <ProfileField
        id="algerianId"
        label="Algerian ID (carte de sejour)"
        missing={isFieldMissing("algerianId")}
        error={errors.algerianId}
      >
        <Input
          id="algerianId"
          type="text"
          value={formData.algerianId}
          onChange={(event) => handleChange("algerianId", event.target.value)}
          className={FIELD_INPUT_CLASS}
        />
      </ProfileField>

      <ProfileField
        id="country"
        label="Country"
        missing={isFieldMissing("country")}
        error={errors.country}
      >
        <Select
          value={formData.country}
          onValueChange={(value) => handleChange("country", value)}
        >
          <SelectTrigger className={FIELD_INPUT_CLASS}>
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="algeria">Algeria</SelectItem>
            <SelectItem value="france">France</SelectItem>
            <SelectItem value="usa">USA</SelectItem>
            {countries.map((country) => (
              <SelectItem className="capitalize" key={country} value={country}>
                {country}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </ProfileField>
    </>
  );
}
