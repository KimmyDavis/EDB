"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Validator from "validatorjs";
import { toast } from "sonner";
import { authClient } from "@/lib/authClient";
import { parseDateOfBirth } from "@/lib/date-of-birth";

const DRAFT_KEY = "profileInfo";

const VALIDATION_RULES = {
  name: "required|string|min:3",
  email: "required|email",
  username: "required|string|min:3",
  phone: "required|regex:/^\\+?\\d{9,15}$/",
  matricule: "required|string|min:5",
  passport: "required|string|min:5",
  algerianId: "required|string|min:6",
  country: "required|string",
  course: "required|string",
  language: "required|string",
  gender: "required|in:m,f",
};

const REQUIRED_FIELDS = [
  { key: "name", label: "Full Name" },
  { key: "email", label: "Email" },
  { key: "username", label: "Username" },
  { key: "gender", label: "Gender" },
  { key: "phone", label: "Phone" },
  { key: "passport", label: "Passport number" },
  { key: "matricule", label: "Matricule number" },
  { key: "country", label: "Country" },
  { key: "language", label: "Language" },
  { key: "algerianId", label: "Algerian ID" },
  { key: "course", label: "Course" },
  { key: "dateOfBirth", label: "Date of birth" },
];

const buildInitialState = (user, mode) => {
  const base = {
    name: user?.name || "",
    email: user?.email || "",
    username: user?.username || "",
    phone: user?.phone || "",
    matricule: user?.matricule || "",
    passport: user?.passport || "",
    algerianId: user?.algerianId || "",
    country: user?.country || "",
    dateOfBirth: parseDateOfBirth(user?.dateOfBirth) || "",
    course: user?.course || "",
    language: user?.language || "",
    gender: user?.gender || "",
  };

  if (mode === "admin") {
    return {
      ...base,
      verified: !!user?.verified,
      left: !!user?.left,
      deleted: !!user?.deleted,
    };
  }

  return base;
};

const readDraft = () => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed) return null;
    parsed.dateOfBirth = parseDateOfBirth(parsed.dateOfBirth) || "";
    return parsed;
  } catch {
    return null;
  }
};

export default function useProfileForm({ mode = "self", targetUser }) {
  const router = useRouter();
  const isAdminMode = mode === "admin";

  const [formData, setFormData] = useState(() => buildInitialState(targetUser, mode));
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!targetUser) return;

    if (!isAdminMode) {
      const draft = readDraft();
      if (draft) {
        setFormData(draft);
        return;
      }
    }

    setFormData(buildInitialState(targetUser, mode));
  }, [targetUser, mode, isAdminMode]);

  useEffect(() => {
    if (isAdminMode || typeof window === "undefined") return;
    if (!formData.email) return;
    localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
  }, [formData, isAdminMode]);

  const handleChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (field === "dateOfBirth") {
      setErrors((prev) => ({
        ...prev,
        dateOfBirth: value ? "" : "The date of birth is required.",
      }));
      return;
    }

    const rule = VALIDATION_RULES[field];
    if (!rule) return;

    const validation = new Validator({ [field]: value }, { [field]: rule });
    setErrors((prev) => ({
      ...prev,
      [field]: validation.fails() ? validation.errors.first(field) : "",
    }));
  }, []);

  const missingFields = useMemo(
    () => REQUIRED_FIELDS.filter(({ key }) => !formData[key] || errors[key]),
    [formData, errors],
  );

  const isFieldMissing = useCallback(
    (key) => missingFields.some((field) => field.key === key),
    [missingFields],
  );

  const isFormValid = useMemo(
    () =>
      REQUIRED_FIELDS.every(({ key }) => Boolean(formData[key])) &&
      !Object.values(errors).some(Boolean),
    [formData, errors],
  );

  const handleSubmit = useCallback(
    async (event) => {
      event?.preventDefault?.();

      if (!isFormValid) {
        toast.error("Please fill in all required fields");
        return;
      }

      setIsSaving(true);

      try {
        if (isAdminMode) {
          if (!targetUser?.id) {
            toast.error("No user selected to edit.");
            return;
          }

          const { error } = await authClient.admin.updateUser({
            userId: targetUser.id,
            data: {
              ...formData,
              username: formData.username.trim().replaceAll(" ", ""),
              matricule: formData.matricule.toLowerCase(),
              dateOfBirth: formData.dateOfBirth || null,
            },
          });

          if (error) {
            toast.error(error.message || "Could not update user.");
            return;
          }

          toast.success("User updated successfully.");
          router.push(`/home/admin/users/${targetUser.id}`);
          return;
        }

        const rest = { ...formData };
        delete rest.email;
        const { data } = await authClient.updateUser({
          ...rest,
          username: rest.username.replaceAll(" ", ""),
          matricule: rest.matricule.toLowerCase(),
          dateOfBirth: rest.dateOfBirth || null,
        });

        if (data?.status) {
          localStorage.removeItem(DRAFT_KEY);
          toast.success("Profile updated successfully!");
          router.push("/home");
        }
      } catch (error) {
        toast.error(error?.message || "Something went wrong while saving.");
      } finally {
        setIsSaving(false);
      }
    },
    [formData, isFormValid, isAdminMode, targetUser, router],
  );

  return {
    formData,
    errors,
    isSaving,
    missingFields,
    isFieldMissing,
    isFormValid,
    handleChange,
    handleSubmit,
    isAdminMode,
  };
}
