const APP_TIMEZONE = process.env.APP_TIMEZONE || "Africa/Lagos";

const partsInTimezone = (date, timeZone = APP_TIMEZONE) => {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(date);
  const lookup = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    year: Number(lookup.year),
    month: Number(lookup.month),
    day: Number(lookup.day),
  };
};

/*
utcMidnightOfLocalDay
does: resolves the calendar day the user is living in (in the app timezone) and
      returns its UTC-midnight instant. Day-based records are stored in this
      representation, so reads and writes speak the same language.
*/
const utcMidnightOfLocalDay = (value = new Date(), timeZone = APP_TIMEZONE) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const { year, month, day } = partsInTimezone(date, timeZone);
  return new Date(Date.UTC(year, month - 1, day));
};

const startOfUtcDay = (value = new Date()) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
};

const addDays = (date, days) => new Date(date.getTime() + days * 86400000);

export {
  APP_TIMEZONE,
  partsInTimezone,
  utcMidnightOfLocalDay,
  startOfUtcDay,
  addDays,
};
