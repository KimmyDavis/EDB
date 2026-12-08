"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, User, User2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/authClient";
import useProfileForm from "@/hooks/use-profile-form";
import ProfileFormShell from "@/components/profile/ProfileFormShell";
import ProfileIdentityFields from "@/components/profile/ProfileIdentityFields";
import ProfileDocumentFields from "@/components/profile/ProfileDocumentFields";
import ProfileAcademicFields from "@/components/profile/ProfileAcademicFields";

const formatTimestamp = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const ProfileForm = () => {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  const { user } = data || {};

  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showPolicyNotice, setShowPolicyNotice] = useState(false);

  const {
    formData,
    errors,
    isSaving,
    missingFields,
    isFieldMissing,
    isFormValid,
    handleChange,
    handleSubmit,
  } = useProfileForm({ mode: "self", targetUser: user });

  const handleDeleteAccount = async () => {
    const shouldDelete = window.confirm(
      "Delete your account permanently? This action cannot be undone.",
    );
    if (!shouldDelete) return;

    setIsDeletingAccount(true);
    try {
      const { error } = await authClient.deleteUser({ callbackURL: "/" });
      if (error) {
        toast.error(
          error.message ||
            "Could not delete account. Please sign in again and retry.",
        );
        return;
      }
      localStorage.removeItem("profileInfo");
      toast.success("Your account has been deleted.");
      router.push("/");
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/home");
    }
  };

  const handleCancel = () => {
    localStorage.removeItem("profileInfo");
    router.push("/home");
  };

  const fieldProps = { formData, errors, isFieldMissing, handleChange };

  return (
    <section className="relative py-8 sm:py-16 lg:py-20 bg-theme-gold">
      <Image
        src="/images/backgrounds/fabric-of-squares.png"
        width={1000}
        height={1000}
        alt="square fabric image background"
        className="fixed top-0 left-0 w-full h-screen object-cover z-0"
      />
      <div className="relative max-w-7xl z-10 xl:px-16 lg:px-8 px-4 mx-auto">
        <div className="mb-4 flex justify-start">
          <Button
            type="button"
            variant="outline"
            onClick={handleBack}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </div>

        <div className="flex flex-col gap-8 items-center w-full">
          <div className="header flex flex-col gap-2 items-center justify-center">
            <Image
              src="/images/logo.svg"
              width={50}
              height={50}
              alt="church of boumerdes logo"
              className="bg-[#fff5]"
            />
            <h1>The Church of Boumerdes</h1>
          </div>

          <ProfileFormShell
            title="Edit your profile"
            missingFields={missingFields}
            lastUpdated={formatTimestamp(user?.updatedAt)}
            isSaving={isSaving || isPending}
            isFormValid={isFormValid}
            onCancel={handleCancel}
            onSave={handleSubmit}
            aside={
              <div className="flex-1">
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-1">
                    <h6 className="text-primary text-sm font-medium">
                      User profile
                    </h6>
                    <p className="text-sm text-muted-foreground font-normal leading-6">
                      By submitting this form you agree to our{" "}
                      <button
                        type="button"
                        onClick={() =>
                          setShowPolicyNotice((current) => !current)
                        }
                        className="underline underline-offset-4 text-primary hover:text-primary/80"
                      >
                        privacy policy and terms of use
                      </button>
                      .
                    </p>
                    {showPolicyNotice && (
                      <div className="text-xs text-muted-foreground leading-5 rounded-md border border-theme-gold/25 bg-[#fff4] p-3">
                        <p>
                          Your information is used only for account management
                          and identification in events you attend.
                        </p>
                        <p>
                          Access to your data is restricted to authorized
                          administrators for intended church operations only.
                        </p>
                        <p>
                          Your data is not shared with third parties unless
                          explicitly authorized and released by admins for a
                          valid and approved purpose.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="icon flex w-full items-center justify-center text-theme-gold">
                    {formData.gender === "f" ? (
                      <User2 size={100} />
                    ) : (
                      <User size={100} />
                    )}
                  </div>

                  <div className="flex flex-col items-center">
                    <h5 className="text-primary text-base font-medium">
                      {formData?.username || user?.name || "---"}
                    </h5>
                    <p className="text-sm text-muted-foreground font-normal">
                      {formData?.email || ""}
                    </p>
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      disabled={isDeletingAccount}
                      className="mt-3 text-xs font-medium text-red-600 underline underline-offset-4 transition hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isDeletingAccount
                        ? "Deleting account..."
                        : "Delete account"}
                    </button>
                  </div>
                </div>
              </div>
            }
          >
            <div className="compulsory bg-transparent!">compulsory fields</div>
            <ProfileIdentityFields {...fieldProps} />
            <ProfileDocumentFields {...fieldProps} />
            <ProfileAcademicFields {...fieldProps} />
          </ProfileFormShell>
        </div>
      </div>
    </section>
  );
};

export default ProfileForm;
