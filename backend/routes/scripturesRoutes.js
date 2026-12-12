import express from "express";
import mongoose from "mongoose";
import { Scripture } from "../models/scriptureModel.js";
import { User } from "../models/usersModel.js";
import { checkJwt } from "../middleware/verifyJWT.js";

const router = express.Router();
const ALLOWED_ROLES = ["admin", "liturgy"];

const getUserId = (req) =>
  req.auth?.sub || req.auth?.id || req.auth?.userId || null;

const toUtcDay = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
};

router.use(checkJwt);

// Writes are restricted to liturgy/admins; reads are open to any signed-in
// user so the dashboard can show today's word without a manual publish step.
const requireManager = async (req, res, next) => {
  const userId = getUserId(req);
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(401).json({ message: "Unauthorized." });
  }
  const user = await User.findById(userId).select("role").lean();
  if (!user || !ALLOWED_ROLES.includes(user.role)) {
    return res
      .status(403)
      .json({ message: "Only liturgy and admins can manage scriptures." });
  }
  next();
};

router.get("/", async (req, res) => {
  const scriptures = await Scripture.find({}).sort({ date: -1 }).lean();
  return res.status(200).json({ scriptures });
});

router.post("/", requireManager, async (req, res) => {
  const { date, scripture, body, devotional } = req.body || {};
  const day = toUtcDay(date);
  if (!day) {
    return res.status(400).json({ message: "A valid date is required." });
  }

  const existing = await Scripture.findOne({ date: day });
  if (existing) {
    return res
      .status(409)
      .json({ message: "An entry already exists for that day." });
  }

  const created = await Scripture.create({
    date: day,
    scripture: scripture || "",
    body: body || "",
    devotional: devotional || "",
  });
  return res.status(201).json({ scripture: created });
});

router.patch("/:id", requireManager, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid entry id." });
  }

  const { date, scripture, body, devotional } = req.body || {};
  const updates = {};
  if (date !== undefined) {
    const day = toUtcDay(date);
    if (!day) {
      return res.status(400).json({ message: "A valid date is required." });
    }
    const clash = await Scripture.findOne({ date: day, _id: { $ne: id } });
    if (clash) {
      return res
        .status(409)
        .json({ message: "Another entry already exists for that day." });
    }
    updates.date = day;
  }
  if (scripture !== undefined) updates.scripture = scripture;
  if (body !== undefined) updates.body = body;
  if (devotional !== undefined) updates.devotional = devotional;

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: "No fields to update." });
  }

  const updated = await Scripture.findByIdAndUpdate(id, updates, {
    new: true,
  }).lean();
  if (!updated) {
    return res.status(404).json({ message: "Entry not found." });
  }
  return res.status(200).json({ scripture: updated });
});

router.delete("/:id", requireManager, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid entry id." });
  }

  const deleted = await Scripture.findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ message: "Entry not found." });
  }
  return res.status(200).json({ message: "Entry deleted." });
});

export default router;
