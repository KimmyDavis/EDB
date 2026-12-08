import {
  Ban,
  Bell,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";

export const ADMIN_ACTIONS = [
  {
    key: "users",
    title: "Users",
    path: "/home/admin/users",
    icon: Users,
    description:
      "Search members and update their profile information, status flags, and contact details.",
    countLabel: "members",
  },
  {
    key: "verify",
    title: "Verify Accounts",
    path: "/home/admin/verify",
    icon: UserCheck,
    description:
      "Approve new member accounts so they can take part in events and services.",
    countLabel: "pending",
  },
  {
    key: "roles",
    title: "Manage Roles",
    path: "/home/admin/roles",
    icon: ShieldCheck,
    description:
      "Assign admin, liturgy, media, or user roles to control what each member can do.",
    countLabel: "with elevated roles",
  },
  {
    key: "ban",
    title: "Ban Accounts",
    path: "/home/admin/ban",
    icon: Ban,
    description:
      "Suspend a member account with a reason, or restore an account that was banned.",
    countLabel: "banned",
  },
  {
    key: "delete",
    title: "Delete Accounts",
    path: "/home/admin/delete",
    icon: Trash2,
    description:
      "Permanently remove accounts that stayed unverified for more than a week.",
    countLabel: "eligible for deletion",
  },
  {
    key: "notify",
    title: "Send Notification",
    path: "/home/admin/notify",
    icon: Bell,
    description:
      "Broadcast an announcement with an optional image to every member.",
    countLabel: "subscribed devices",
  },
];

export const ADMIN_HUB_PATH = "/home/admin";
