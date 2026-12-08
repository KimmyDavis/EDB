import { Song } from "../models/songsModel.js";
import { SongOfTheDay } from "../models/songOfTheDayModel.js";
import { utcMidnightOfLocalDay } from "./appTime.js";

const startOfUtcDay = (value = new Date()) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
};

const hasLink = (song) =>
  Array.isArray(song.links) &&
  song.links.some((link) => String(link || "").trim());

/*
pickSongOfTheDay
does: chooses a random song (with at least one link) for the given day and
      stores it. Idempotent — an existing pick for that day is returned as-is,
      so everyone sees the same song for the whole day.
returns: the stored entry, or null when no eligible song exists.
*/
const pickSongOfTheDay = async (value = new Date()) => {
  const date = utcMidnightOfLocalDay(value);
  if (!date) return null;

  const existing = await SongOfTheDay.findOne({ date }).lean();
  if (existing) return existing;

  const songs = await Song.find({
    links: { $exists: true, $ne: [] },
  })
    .select("_id links")
    .sort({ _id: 1 })
    .lean();

  const eligible = songs.filter(hasLink);
  if (!eligible.length) return null;

  const index = Math.floor(Math.random() * eligible.length);
  const chosen = eligible[index];

  try {
    const created = await SongOfTheDay.create({
      date,
      songId: chosen._id,
      pickedAt: new Date(),
    });
    return created.toObject();
  } catch (error) {
    // A concurrent request may have created it first.
    if (error?.code === 11000) {
      return SongOfTheDay.findOne({ date }).lean();
    }
    throw error;
  }
};

export { pickSongOfTheDay, startOfUtcDay };
