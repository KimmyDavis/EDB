"use client";

import { useRouter } from "next/navigation";
import useProfileForm from "@/hooks/use-profile-form";
import ProfileFormShell from "@/components/profile/ProfileFormShell";
import ProfileIdentityFields from "@/components/profile/ProfileIdentityFields";
import ProfileDocumentFields from "@/components/profile/ProfileDocumentFields";
import ProfileAcademicFields from "@/components/profile/ProfileAcademicFields";
import ProfileStatusFields from "@/components/profile/ProfileStatusFields";

export default function AdminUserEditForm({ user }) {
  const router = useRouter();
  const {
    formData,
    errors,
    isSaving,
    missingFields,
    isFieldMissing,
    isFormValid,
    handleChange,
    handleSubmit,
  } = useProfileForm({ mode: "admin", targetUser: user });

  const fieldProps = { formData, errors, isFieldMissing, handleChange };

  return (
    <ProfileFormShell
      title={`Edit ${user?.name || user?.username || "user"}`}
      missingFields={missingFields}
      isSaving={isSaving}
      isFormValid={isFormValid}
      onCancel={() => router.push(`/home/admin/users/${user?.id}`)}
      onSave={handleSubmit}
    >
      <div className="compulsory bg-transparent!">account details</div>
      <ProfileIdentityFields {...fieldProps} emailDisabled={false} />
      <ProfileDocumentFields {...fieldProps} />
      <ProfileAcademicFields {...fieldProps} />
      <div className="compulsory bg-transparent!">status</div>
      <ProfileStatusFields {...fieldProps} />
    </ProfileFormShell>
  );
}
