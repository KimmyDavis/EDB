import mongoose from "mongoose";
import { customAlphabet } from "nanoid";

const randomCode = customAlphabet("1234567890ABDCEFG", 7);

const PlaylistSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    code: {
      type: String,
      default: randomCode(),
      unique: true,
    },
    songs: {
      type: [
        {
          songId: {
            type: mongoose.Types.ObjectId,
            ref: "Song",
          },
          section: String,
        },
      ],
      default: [],
    },
    createdBy: {
      type: mongoose.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

const Playlist = mongoose.model("Playlist", PlaylistSchema);

export { Playlist };
