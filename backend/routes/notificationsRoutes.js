import express from "express";
import mongoose from "mongoose";
import { Subscription } from "../models/subscriptionModel.js";
import { Notification } from "../models/notificationModel.js";
import { NotificationState } from "../models/notificationStateModel.js";
import { User } from "../models/usersModel.js";
import { checkJwt } from "../middleware/verifyJWT.js";
import {
  dispatchToUser,
  dispatchToRole,
  dispatchToAll,
} from "../utils/pushHelper.js";
import { logEvents } from "../middleware/logger.js";
import { runDailyDigest } from "../utils/dailyDigest.js";

const router = express.Router();

const EDITOR_ROLES = ["admin", "liturgy", "media"];
const isProduction =
  process.env.NODE_ENV === "production" || process.env.ENV === "production";

const getUserId = (req) =>
  req.auth?.sub || req.auth?.id || req.auth?.userId || null;

const isValidUserId = (userId) =>
  Boolean(userId) && mongoose.Types.ObjectId.isValid(userId);

/*
POST /notifications/sync
called after every successful login/signup. Creates the device entry when it
does not exist yet, or rebinds it to the current user when the account tied
to the device has changed.
*/
const syncSubscription = async (req, res) => {
  const userId = getUserId(req);
  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Invalid session." });
  }

  const { subscription, userAgent } = req.body || {};
  const endpoint = subscription?.endpoint;
  const p256dh = subscription?.keys?.p256dh;
  const auth = subscription?.keys?.auth;

  if (!endpoint || !p256dh || !auth) {
    return res
      .status(400)
      .json({ message: "A valid push subscription is required." });
  }

  const saved = await Subscription.findOneAndUpdate(
    { endpoint },
    {
      $set: {
        userId,
        keys: { p256dh, auth },
        active: true,
        lastSyncedAt: new Date(),
        ...(userAgent ? { userAgent } : {}),
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

  return res.status(200).json({
    message: "Subscription synced.",
    subscriptionId: saved._id,
  });
};

/*
POST /notifications/unsubscribe
removes a device subscription that belongs to the current user.
*/
const unsubscribe = async (req, res) => {
  const userId = getUserId(req);
  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Invalid session." });
  }

  const { endpoint } = req.body || {};
  if (!endpoint) {
    return res.status(400).json({ message: "An endpoint is required." });
  }

  const result = await Subscription.deleteOne({ endpoint, userId });
  return res.status(200).json({
    message: "Unsubscribed.",
    removed: result.deletedCount,
  });
};

/*
GET /notifications/status
tells the client whether the current user has any active device subscribed.
*/
const getStatus = async (req, res) => {
  const userId = getUserId(req);
  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Invalid session." });
  }

  const count = await Subscription.countDocuments({ userId, active: true });
  return res.status(200).json({ hasSubscription: count > 0 });
};

/*
POST /notifications/test
dev-only helper that dispatches a test notification to the current editor.
*/
const sendTest = async (req, res) => {
  if (isProduction) {
    return res.status(404).json({ message: "Not found." });
  }

  const userId = getUserId(req);
  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Invalid session." });
  }

  const user = await User.findById(userId).lean();
  if (!user || !EDITOR_ROLES.includes(user.role)) {
    return res
      .status(403)
      .json({ message: "Only editors can send test notifications." });
  }

  const result = await dispatchToUser(userId, {
    title: "EDB test notification",
    body: "Push notifications are working.",
    tag: "edb-test",
    data: { url: "/home" },
    ttl: 60,
  });

  return res.status(200).json({ message: "Test dispatched.", ...result });
};

/*
POST /notifications/account-pending
notifies all admins that a new account awaits approval. Accepts either a
valid JWT (email signup flow) or a trusted internal hook call carrying the
X-Internal-Secret header (Better Auth user.creation hook covers social signup).
*/
const announceAccountPending = async (req, res) => {
  let userId = getUserId(req);

  if (!isValidUserId(userId)) {
    const headerSecret = req.headers["x-internal-secret"];
    const expected = process.env.INTERNAL_HOOK_SECRET;
    if (expected && headerSecret === expected) {
      userId = String(req.body?.userId || "").trim();
    }
  }

  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Unauthorized." });
  }

  const user = await User.findById(userId)
    .select("name username email")
    .lean();
  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  const result = await dispatchToRole("admin", {
    title: "New account pending approval",
    body: `${user.name || user.username || user.email} just created an account awaiting approval.`,
    data: { url: "/auth/admin-actions" },
    tag: "admin-approval",
    ttl: 60 * 60 * 24 * 7,
  });

  return res.status(200).json({ message: "Admins notified.", ...result });
};

// public route (auth handled inside) - must be registered before checkJwt
router.post("/account-pending", announceAccountPending);

/*
POST /notifications/daily
cron-only endpoint (guarded by a shared secret header) that runs the daily
digest of birthday, event, mass and scripture notifications.
*/
const runDaily = async (req, res) => {
  const expected = process.env.CRON_SECRET;
  const provided =
    req.headers["x-cron-secret"] || req.headers["X-Cron-Secret"];
  if (!expected || provided !== expected) {
    return res.status(401).json({ message: "Unauthorized." });
  }

  try {
    const summary = await runDailyDigest();
    return res.status(200).json({ message: "Daily digest sent.", summary });
  } catch (error) {
    logEvents(
      `daily digest failed: ${error?.message || error}`,
      "pushLog.log",
    );
    return res
      .status(500)
      .json({ message: error?.message || "Daily digest failed." });
  }
};

router.post("/daily", runDaily);

router.use(checkJwt);

/*
resolveViewer
does: loads the current user's id, role and lastClearAllNotifications so the
      notification queries can apply the audience match and the clear gate.
*/
const resolveViewer = async (userId) => {
  const user = await User.findById(userId)
    .select("role lastClearAllNotifications")
    .lean();
  if (!user) return null;
  const roles = String(user.role || "user")
    .split(",")
    .map((role) => role.trim())
    .filter(Boolean);
  return { ...user, roles };
};

/*
audienceFilter
does: matches notifications addressed to everyone, this user, or their roles.
*/
const audienceFilter = (viewer) => ({
  $or: [
    { audience: "all" },
    { audienceUserIds: viewer._id },
    { audienceRoles: { $in: viewer.roles } },
  ],
});

const matchesAudience = (notification, viewer) => {
  if (notification.audience === "all") return true;
  if (
    (notification.audienceUserIds || []).some(
      (id) => String(id) === String(viewer._id),
    )
  ) {
    return true;
  }
  return (notification.audienceRoles || []).some((role) =>
    viewer.roles.includes(role),
  );
};

const visibleFilter = (viewer) => {
  const filter = audienceFilter(viewer);
  if (viewer.lastClearAllNotifications) {
    filter.createdAt = { $gte: viewer.lastClearAllNotifications };
  }
  return filter;
};

/*
GET /notifications
lists the current user's visible notifications, newest first, with read flags.
*/
const listNotifications = async (req, res) => {
  const userId = getUserId(req);
  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Invalid session." });
  }

  const viewer = await resolveViewer(userId);
  if (!viewer) {
    return res.status(404).json({ message: "User not found." });
  }

  const limit = Math.min(Number(req.query.limit) || 100, 200);
  const notifications = await Notification.find(visibleFilter(viewer))
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  const ids = notifications.map((notification) => notification._id);
  const states = await NotificationState.find({
    userId,
    notificationId: { $in: ids },
  }).lean();
  const stateByNotification = new Map(
    states.map((state) => [String(state.notificationId), state]),
  );

  const visible = notifications
    .filter((notification) => {
      const state = stateByNotification.get(String(notification._id));
      return !state?.dismissedAt;
    })
    .map((notification) => {
      const state = stateByNotification.get(String(notification._id));
      return {
        ...notification,
        read: Boolean(state?.readAt),
        readAt: state?.readAt || null,
      };
    });

  return res.status(200).json({ notifications: visible });
};

/*
getVisibleIds
does: returns the ids of notifications currently visible to the viewer.
*/
const getVisibleIds = async (viewer) => {
  const notifications = await Notification.find(visibleFilter(viewer))
    .select("_id")
    .lean();
  const ids = notifications.map((notification) => notification._id);
  const dismissed = await NotificationState.find({
    userId: viewer._id,
    notificationId: { $in: ids },
    dismissedAt: { $ne: null },
  })
    .select("notificationId")
    .lean();
  const dismissedSet = new Set(
    dismissed.map((state) => String(state.notificationId)),
  );
  return ids.filter((id) => !dismissedSet.has(String(id)));
};

/*
GET /notifications/unread-count
returns the number of unread, non-dismissed notifications for the user.
*/
const getUnreadCount = async (req, res) => {
  const userId = getUserId(req);
  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Invalid session." });
  }

  const viewer = await resolveViewer(userId);
  if (!viewer) {
    return res.status(404).json({ message: "User not found." });
  }

  const ids = await getVisibleIds(viewer);
  if (!ids.length) return res.status(200).json({ count: 0 });

  const read = await NotificationState.find({
    userId,
    notificationId: { $in: ids },
    readAt: { $ne: null },
  })
    .select("notificationId")
    .lean();
  const readSet = new Set(read.map((state) => String(state.notificationId)));

  const count = ids.filter((id) => !readSet.has(String(id))).length;
  return res.status(200).json({ count });
};

/*
PATCH /notifications/read-all
marks every visible notification as read for the current user.
*/
const markAllRead = async (req, res) => {
  const userId = getUserId(req);
  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Invalid session." });
  }

  const viewer = await resolveViewer(userId);
  if (!viewer) {
    return res.status(404).json({ message: "User not found." });
  }

  const ids = await getVisibleIds(viewer);
  if (!ids.length) return res.status(200).json({ updated: 0 });

  const now = new Date();
  const result = await NotificationState.bulkWrite(
    ids.map((id) => ({
      updateOne: {
        filter: { userId, notificationId: id },
        update: { $set: { readAt: now }, $setOnInsert: { seenAt: now } },
        upsert: true,
      },
    })),
  );
  return res.status(200).json({ updated: result.upsertedCount + result.modifiedCount });
};

/*
PATCH /notifications/clear-all
hides everything currently in the inbox by advancing the clear gate.
*/
const clearAll = async (req, res) => {
  const userId = getUserId(req);
  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Invalid session." });
  }

  const viewer = await resolveViewer(userId);
  if (!viewer) {
    return res.status(404).json({ message: "User not found." });
  }

  const ids = await getVisibleIds(viewer);
  const now = new Date();

  if (ids.length) {
    await NotificationState.bulkWrite(
      ids.map((id) => ({
        updateOne: {
          filter: { userId, notificationId: id },
          update: { $set: { readAt: now }, $setOnInsert: { seenAt: now } },
          upsert: true,
        },
      })),
    );
  }

  await User.updateOne(
    { _id: userId },
    { $set: { lastClearAllNotifications: now } },
  );

  return res.status(200).json({ cleared: ids.length });
};

/*
getViewerNotification
does: loads a notification and confirms it belongs to the viewer's audience.
*/
const getViewerNotification = async (userId, id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return { error: "invalid" };
  const viewer = await resolveViewer(userId);
  if (!viewer) return { error: "user" };
  const notification = await Notification.findById(id).lean();
  if (!notification || !matchesAudience(notification, viewer)) {
    return { error: "notfound" };
  }
  return { notification };
};

/*
PATCH /notifications/:id/read
marks a single notification as read.
*/
const markOneRead = async (req, res) => {
  const userId = getUserId(req);
  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Invalid session." });
  }

  const { error } = await getViewerNotification(userId, req.params.id);
  if (error === "invalid") {
    return res.status(400).json({ message: "Invalid notification id." });
  }
  if (error) {
    return res.status(404).json({ message: "Notification not found." });
  }

  const now = new Date();
  const state = await NotificationState.findOneAndUpdate(
    { userId, notificationId: req.params.id },
    { $set: { readAt: now }, $setOnInsert: { seenAt: now } },
    { new: true, upsert: true },
  ).lean();

  return res.status(200).json({ readAt: state?.readAt || now });
};

/*
PATCH /notifications/:id/dismiss
hides a single notification from the inbox.
*/
const dismissOne = async (req, res) => {
  const userId = getUserId(req);
  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Invalid session." });
  }

  const { error } = await getViewerNotification(userId, req.params.id);
  if (error === "invalid") {
    return res.status(400).json({ message: "Invalid notification id." });
  }
  if (error) {
    return res.status(404).json({ message: "Notification not found." });
  }

  const now = new Date();
  await NotificationState.findOneAndUpdate(
    { userId, notificationId: req.params.id },
    {
      $set: { dismissedAt: now, readAt: now },
      $setOnInsert: { seenAt: now },
    },
    { upsert: true },
  );

  return res.status(200).json({ dismissedAt: now });
};

/*
GET /notifications/subscriptions/count
returns the number of active push subscriptions in the system.
*/
const getSubscriptionCount = async (req, res) => {
  const count = await Subscription.countDocuments({ active: true });
  return res.status(200).json({ count });
};

/*
POST /notifications/broadcast
admin-only: stores one notification for everyone and pushes to all devices.
*/
const broadcast = async (req, res) => {
  const userId = getUserId(req);
  if (!isValidUserId(userId)) {
    return res.status(401).json({ message: "Invalid session." });
  }

  const sender = await User.findById(userId).select("role").lean();
  if (!sender || sender.role !== "admin") {
    return res.status(403).json({ message: "Only admins can broadcast." });
  }

  const title = String(req.body?.title || "").trim();
  const body = String(req.body?.body || "").trim();
  const image = String(req.body?.image || "").trim();

  if (!title) {
    return res.status(400).json({ message: "A title is required." });
  }

  const result = await dispatchToAll({
    title,
    body,
    image: image || undefined,
    icon: image || undefined,
    tag: `broadcast-${Date.now()}`,
    data: { url: "/home/notifications" },
    ttl: 60 * 60 * 24 * 7,
  });

  return res.status(201).json({
    message: "Broadcast sent.",
    sent: result.sent,
    failed: result.failed,
  });
};

router.get("/", listNotifications);
router.get("/unread-count", getUnreadCount);
router.get("/subscriptions/count", getSubscriptionCount);
router.patch("/read-all", markAllRead);
router.patch("/clear-all", clearAll);
router.patch("/:id/read", markOneRead);
router.patch("/:id/dismiss", dismissOne);
router.post("/broadcast", broadcast);

router.post("/sync", syncSubscription);
router.post("/subscribe", syncSubscription);
router.post("/unsubscribe", unsubscribe);
router.get("/status", getStatus);
router.post("/test", sendTest);

export default router;
