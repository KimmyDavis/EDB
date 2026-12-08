import mongoose from "mongoose";

const ScriptureSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      unique: true,
      index: true,
    },
    scripture: {
      type: String,
      default: "",
    },
    body: {
      type: String,
      default: "",
    },
    devotional: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

const Scripture = mongoose.model("Scripture", ScriptureSchema);

export { Scripture };
