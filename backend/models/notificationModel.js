import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "Eglise de Boumerdes",
    },
    body: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "",
    },
    url: {
      type: String,
      default: "",
    },
    tag: {
      type: String,
      default: "",
    },
    audience: {
      type: String,
      enum: ["all", "users", "roles"],
      default: "all",
      index: true,
    },
    audienceUserIds: {
      type: [mongoose.Types.ObjectId],
      default: [],
      index: true,
    },
    audienceRoles: {
      type: [String],
      default: [],
      index: true,
    },
  },
  { timestamps: true },
);

NotificationSchema.index({ createdAt: -1 });

const Notification = mongoose.model("Notification", NotificationSchema);

export { Notification };
