import mongoose from "mongoose";

const SongOfTheDaySchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      unique: true,
      index: true,
    },
    songId: {
      type: mongoose.Types.ObjectId,
      ref: "Song",
      required: true,
      index: true,
    },
    pickedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

const SongOfTheDay = mongoose.model("SongOfTheDay", SongOfTheDaySchema);

export { SongOfTheDay };
