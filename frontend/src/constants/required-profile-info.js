export const REQUIRED_PROFILE_INFO_FIELDS = [
  "phone",
  "matricule",
  "passport",
  "algerianId",
  "country",
  "dateOfBirth",
  "course",
  "language",
  "gender",
];

export const hasRequiredProfileInfo = (user = {}) => {
  return REQUIRED_PROFILE_INFO_FIELDS.every((field) => Boolean(user?.[field]));
};

export const hasCompleteAccountDetails = (user = {}) => {
  const fields = REQUIRED_PROFILE_INFO_FIELDS.filter(
    (field) => field !== "dateOfBirth",
  );
  return (
    fields.every((field) => Boolean(user?.[field])) &&
    Boolean(user?.dateOfBirth || user?.birthdate)
  );
};
