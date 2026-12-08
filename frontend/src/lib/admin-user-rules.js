import { USER_ROLE, normalizeUserRole } from "@/lib/roles";

const WEEK_IN_MS = 7 * 24 * 60 * 60 * 1000;

export const getUserRole = (user) => normalizeUserRole(user?.role);

export const isElevatedRole = (user) => getUserRole(user) !== USER_ROLE;

export const isBannableUser = (user) =>
  getUserRole(user) === USER_ROLE && !user?.banned;

export const isTestAccount = (user) => !!user?.test;

export const getUpdatedTime = (user) => {
  const date = user?.updatedAt ? new Date(user.updatedAt) : null;
  const time = date?.getTime?.() || NaN;
  return Number.isFinite(time) ? time : null;
};

export const isDeletionEligible = (user) => {
  const updatedTime = getUpdatedTime(user);
  if (!updatedTime) return false;
  return Date.now() - updatedTime >= WEEK_IN_MS && !user?.emailVerified;
};
