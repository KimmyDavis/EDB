const pad = (value) => String(value).padStart(2, "0");

const asDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const toDateOfBirthValue = (value) => {
  const date = asDate(value);
  if (!date) return "";
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate(),
  )}`;
};

export const parseDateOfBirth = (value) => {
  const date = asDate(value);
  if (!date) return undefined;
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
};

export const getDateOfBirthParts = (value) => {
  const date = asDate(value);
  if (!date) return null;
  return {
    day: date.getUTCDate(),
    month: date.getUTCMonth(),
    year: date.getUTCFullYear(),
  };
};

export const formatDateOfBirth = (value) => {
  const date = parseDateOfBirth(value);
  if (!date) return "";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

export const isBirthdayInMonth = (value, monthIndex = new Date().getMonth()) => {
  const parts = getDateOfBirthParts(value);
  if (!parts) return false;
  return parts.month === monthIndex;
};

// Legacy `birthdate` strings look like "D/M" or "DD/MM" (see backend regex).
// Returns a 0-based month index, or null when the value is missing/invalid.
export const getLegacyBirthdateParts = (value) => {
  if (!value || typeof value !== "string") return null;
  const parts = value.split("/");
  if (parts.length !== 2) return null;
  const day = Number(parts[0]);
  const month = Number(parts[1]);
  if (!Number.isInteger(day) || day < 1 || day > 31) return null;
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  return { day, month: month - 1 };
};

export const getLegacyBirthdateMonth = (value) => {
  const parts = getLegacyBirthdateParts(value);
  return parts ? parts.month : null;
};

export const isBirthdayToday = (value, now = new Date()) => {
  const parts = getDateOfBirthParts(value);
  if (!parts) return false;
  return parts.day === now.getDate() && parts.month === now.getMonth();
};

// Bridge the UTC-stored value to react-day-picker, which works in local time.
// Stored (UTC parts) -> local-midnight Date for highlighting the right day.
export const toPickerDate = (value) => {
  const parts = getDateOfBirthParts(value);
  if (!parts) return undefined;
  return new Date(parts.year, parts.month, parts.day);
};

// Picker returns a local-midnight Date -> store as UTC-midnight of that same day.
export const fromPickerDate = (date) => {
  if (!date) return "";
  return new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
};
