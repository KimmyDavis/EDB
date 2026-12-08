import express from "express";
import mongoose from "mongoose";
import { SongOfTheDay } from "../models/songOfTheDayModel.js";
import { Song } from "../models/songsModel.js";
import { User } from "../models/usersModel.js";
import { checkJwt } from "../middleware/verifyJWT.js";
import { pickSongOfTheDay } from "../utils/songOfTheDay.js";
import { utcMidnightOfLocalDay } from "../utils/appTime.js";

const router = express.Router();
const ALLOWED_ROLES = ["admin", "liturgy"];

const getUserId = (req) =>
  req.auth?.sub || req.auth?.id || req.auth?.userId || null;

/*
GET /song-of-the-day
public: returns today's song of the day (picking one if needed).
*/
router.get("/", async (req, res) => {
  const entry = await pickSongOfTheDay();
  if (!entry) {
    return res.status(200).json({ song: null });
  }
  const song = await Song.findById(entry.songId).lean();
  return res
    .status(200)
    .json({ song: song || null, date: entry.date || null });
});

/*
GET /song-of-the-day/history
public: recent picks, newest first.
*/
router.get("/history", async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 30, 90);
  const entries = await SongOfTheDay.find({})
    .sort({ date: -1 })
    .limit(limit)
    .populate("songId")
    .lean();
  return res.status(200).json({ entries });
});

/*
POST /song-of-the-day
admin/liturgy: pin a specific song for a date, or force a re-pick.
body: { songId?, date?, repick? }
*/
router.post("/", checkJwt, async (req, res) => {
  const userId = getUserId(req);
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(401).json({ message: "Unauthorized." });
  }
  const user = await User.findById(userId).select("role").lean();
  if (!user || !ALLOWED_ROLES.includes(user.role)) {
    return res
      .status(403)
      .json({ message: "Only liturgy and admins can set the song of the day." });
  }

  const { songId, date, repick } = req.body || {};
  const day = utcMidnightOfLocalDay(date || new Date());
  if (!day) {
    return res.status(400).json({ message: "Invalid date." });
  }

  if (repick) {
    await SongOfTheDay.deleteOne({ date: day });
    const picked = await pickSongOfTheDay(day);
    return res.status(200).json({ entry: picked });
  }

  if (!songId || !mongoose.Types.ObjectId.isValid(songId)) {
    return res.status(400).json({ message: "A valid songId is required." });
  }
  const song = await Song.findById(songId).select("_id").lean();
  if (!song) {
    return res.status(404).json({ message: "Song not found." });
  }

  const entry = await SongOfTheDay.findOneAndUpdate(
    { date: day },
    { $set: { songId: song._id, pickedAt: new Date() } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).lean();
  return res.status(200).json({ entry });
});

export default router;
