import { getDateOfBirthParts, getLegacyBirthdateParts } from "@/lib/date-of-birth";

const DAY_MS = 24 * 60 * 60 * 1000;

const resolveParts = (user) => {
  const modern = getDateOfBirthParts(user?.dateOfBirth);
  if (modern) return { day: modern.day, month: modern.month };
  const legacy = getLegacyBirthdateParts(user?.birthdate);
  if (legacy) return { day: legacy.day, month: legacy.month };
  return null;
};

const startOfDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

/*
getBirthdayInfo
receives: a user object with either dateOfBirth or legacy birthdate.
returns: { hasBirthday, day, month, daysUntil, isToday, nextBirthday }
  - daysUntil: whole days from today to the next occurrence (0 = today).
  - Feb 29 birthdays fall back to Feb 28 in non-leap years.
*/
export const getBirthdayInfo = (user, now = new Date()) => {
  const parts = resolveParts(user);
  if (!parts) {
    return {
      hasBirthday: false,
      day: null,
      month: null,
      daysUntil: null,
      isToday: false,
      nextBirthday: null,
    };
  }

  const today = startOfDay(now);

  const candidateFor = (year) => {
    const date = new Date(year, parts.month, parts.day);
    // Feb 29 in a non-leap year rolls to Mar 1; clamp it back to Feb 28.
    if (date.getMonth() !== parts.month) return new Date(year, parts.month + 1, 0);
    return date;
  };

  let nextBirthday = candidateFor(today.getFullYear());
  if (nextBirthday < today) {
    nextBirthday = candidateFor(today.getFullYear() + 1);
  }

  const daysUntil = Math.round((nextBirthday - today) / DAY_MS);

  return {
    hasBirthday: true,
    day: parts.day,
    month: parts.month,
    daysUntil,
    isToday: daysUntil === 0,
    nextBirthday,
  };
};

export const formatCountdown = (info) => {
  if (!info?.hasBirthday) return "";
  if (info.isToday) return "🎂 Today is your birthday! 🎉";
  if (info.daysUntil === 1) return "🎂 1 day until your birthday";
  return `🎂 ${info.daysUntil} days until your birthday`;
};
