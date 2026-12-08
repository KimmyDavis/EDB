import mongoose from "mongoose";

const NotificationStateSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    notificationId: {
      type: mongoose.Types.ObjectId,
      ref: "Notification",
      required: true,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
    seenAt: {
      type: Date,
      default: null,
    },
    dismissedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

NotificationStateSchema.index({ userId: 1, notificationId: 1 }, { unique: true });
NotificationStateSchema.index({ userId: 1, readAt: 1 });

const NotificationState = mongoose.model(
  "NotificationState",
  NotificationStateSchema,
);

export { NotificationState };
