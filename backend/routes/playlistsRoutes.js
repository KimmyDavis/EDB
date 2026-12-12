import express from "express";
import mongoose from "mongoose";
import { Playlist } from "../models/playlistModel.js";
import { User } from "../models/usersModel.js";
import { checkJwt } from "../middleware/verifyJWT.js";

const router = express.Router();
const ALLOWED_ROLES = ["admin", "liturgy"];

const getUserId = (req) =>
  req.auth?.sub || req.auth?.id || req.auth?.userId || null;

const sanitizeSongs = (songs) => {
  if (!Array.isArray(songs)) return [];
  return songs
    .filter((entry) => entry?.songId && mongoose.Types.ObjectId.isValid(entry.songId))
    .map((entry) => ({
      songId: entry.songId,
      section: entry.section ? String(entry.section) : "",
    }));
};

const requireManager = async (req, res, next) => {
  const userId = getUserId(req);
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(401).json({ message: "Unauthorized." });
  }
  const user = await User.findById(userId).select("role").lean();
  if (!user || !ALLOWED_ROLES.includes(user.role)) {
    return res
      .status(403)
      .json({ message: "Only liturgy and admins can manage playlists." });
  }
  req.userId = userId;
  next();
};

/*
GET /playlists
any authenticated user: lists all playlists (songs populated).
*/
router.get("/", checkJwt, async (req, res) => {
  const playlists = await Playlist.find({})
    .sort({ createdAt: -1 })
    .populate("songs.songId")
    .lean();
  return res.status(200).json({ playlists });
});

/*
GET /playlists/:id
public: a single playlist (by id or code), songs populated. Works without a
session so shared links can be opened by anyone.
*/
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  let playlist = null;

  if (mongoose.Types.ObjectId.isValid(id)) {
    playlist = await Playlist.findById(id).populate("songs.songId").lean();
  }
  if (!playlist) {
    playlist = await Playlist.findOne({ code: id })
      .populate("songs.songId")
      .lean();
  }

  if (!playlist) {
    return res.status(404).json({ message: "Playlist not found." });
  }
  return res.status(200).json({ playlist });
});

/*
POST /playlists
liturgy/admin: create a playlist.
*/
router.post("/", checkJwt, requireManager, async (req, res) => {
  const { title, description, songs } = req.body || {};
  if (!title || !String(title).trim()) {
    return res.status(400).json({ message: "A title is required." });
  }

  const created = await Playlist.create({
    title: String(title).trim(),
    description: description ? String(description) : "",
    songs: sanitizeSongs(songs),
    createdBy: req.userId,
  });
  const populated = await Playlist.findById(created._id)
    .populate("songs.songId")
    .lean();
  return res.status(201).json({ playlist: populated });
});

/*
PATCH /playlists/:id
liturgy/admin: update title, description and songs.
*/
router.patch("/:id", checkJwt, requireManager, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid playlist id." });
  }

  const { title, description, songs } = req.body || {};
  const updates = {};
  if (title !== undefined) {
    if (!String(title).trim()) {
      return res.status(400).json({ message: "A title is required." });
    }
    updates.title = String(title).trim();
  }
  if (description !== undefined) updates.description = String(description);
  if (songs !== undefined) updates.songs = sanitizeSongs(songs);

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: "No fields to update." });
  }

  const updated = await Playlist.findByIdAndUpdate(id, updates, {
    new: true,
  })
    .populate("songs.songId")
    .lean();
  if (!updated) {
    return res.status(404).json({ message: "Playlist not found." });
  }
  return res.status(200).json({ playlist: updated });
});

/*
DELETE /playlists/:id
liturgy/admin: delete a playlist.
*/
router.delete("/:id", checkJwt, requireManager, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid playlist id." });
  }
  const deleted = await Playlist.findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ message: "Playlist not found." });
  }
  return res.status(200).json({ message: "Playlist deleted." });
});

export default router;
