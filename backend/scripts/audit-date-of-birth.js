import "dotenv/config";
import mongoose from "mongoose";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { User } from "../models/usersModel.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OFFSET_MS = 60 * 60 * 1000;
const CSV_PATH = path.join(__dirname, "date-of-birth-audit.csv");
const BACKUP_PATH = path.join(__dirname, "date-of-birth-backup.json");

const timeOfDayMs = (date) =>
  date.getUTCHours() * 3600000 +
  date.getUTCMinutes() * 60000 +
  date.getUTCSeconds() * 1000 +
  date.getUTCMilliseconds();

const classify = (date) => {
  if (!date) return "none";
  const tod = timeOfDayMs(date);
  if (tod === 0) return "correct";
  if (tod === 23 * 3600000) return "affected";
  return "other";
};

const parseLegacy = (value) => {
  if (!value || typeof value !== "string") return null;
  const parts = value.split("/");
  if (parts.length !== 2) return null;
  const day = Number(parts[0]);
  const month = Number(parts[1]);
  if (!Number.isInteger(day) || day < 1 || day > 31) return null;
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  return { day, month };
};

const legacyAgrees = (legacy, intended) => {
  if (!legacy) return "n/a";
  return legacy.day === intended.getUTCDate() &&
    legacy.month === intended.getUTCMonth() + 1
    ? "yes"
    : "no";
};

const csvEscape = (value) => {
  const str = value === undefined || value === null ? "" : String(value);
  return /[",\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str;
};

const main = async () => {
  await mongoose.connect(process.env.MONGODB_URL);

  const users = await User.find({ dateOfBirth: { $exists: true, $ne: null } })
    .select("_id email name username dateOfBirth birthdate")
    .lean();

  const rows = users.map((user) => {
    const stored = new Date(user.dateOfBirth);
    const bucket = classify(stored);
    const intended =
      bucket === "affected" ? new Date(stored.getTime() + OFFSET_MS) : stored;
    const legacy = parseLegacy(user.birthdate);
    return {
      id: String(user._id),
      email: user.email || "",
      name: user.name || user.username || "",
      stored,
      intended,
      bucket,
      legacy: user.birthdate || "",
      agrees: bucket === "affected" ? legacyAgrees(legacy, intended) : "n/a",
    };
  });

  const counts = rows.reduce(
    (acc, row) => ({ ...acc, [row.bucket]: (acc[row.bucket] || 0) + 1 }),
    {},
  );

  console.log("=== dateOfBirth audit ===");
  console.log(`total with dateOfBirth : ${users.length}`);
  console.log(`correct (00:00 UTC)    : ${counts.correct || 0}`);
  console.log(`affected (23:00 UTC)   : ${counts.affected || 0}`);
  console.log(`other (unexpected)     : ${counts.other || 0}`);
  console.log(`no value               : ${counts.none || 0}`);

  const affected = rows.filter((row) => row.bucket === "affected");
  const mismatches = affected.filter((row) => row.agrees === "no");
  console.log(`legacy birthdate disagrees with +1h: ${mismatches.length}`);

  if (affected.length) {
    console.log("\nFirst affected records (stored -> intended):");
    for (const row of affected.slice(0, 25)) {
      console.log(
        `  ${row.stored.toISOString()} -> ${row.intended
          .toISOString()
          .slice(0, 10)}  ${row.name} <${row.email}>  legacy=${
          row.legacy || "—"
        } (${row.agrees})`,
      );
    }
  }

  const header = [
    "id",
    "email",
    "name",
    "stored",
    "intended",
    "bucket",
    "legacyBirthdate",
    "legacyAgrees",
  ];
  const csv = [
    header.join(","),
    ...rows.map((row) =>
      [
        row.id,
        row.email,
        row.name,
        row.stored.toISOString(),
        row.intended.toISOString(),
        row.bucket,
        row.legacy,
        row.agrees,
      ]
        .map(csvEscape)
        .join(","),
    ),
  ].join("\n");
  fs.writeFileSync(CSV_PATH, csv, "utf8");

  fs.writeFileSync(
    BACKUP_PATH,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        affected: affected.map((row) => ({
          id: row.id,
          dateOfBirth: row.stored.toISOString(),
        })),
      },
      null,
      2,
    ),
    "utf8",
  );

  console.log(`\nCSV written    : ${CSV_PATH}`);
  console.log(`Backup written : ${BACKUP_PATH}`);
  console.log("\nNo data was modified.");
};

main()
  .catch((error) => {
    console.error("Audit failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
