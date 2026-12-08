import "dotenv/config";
import mongoose from "mongoose";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { User } from "../models/usersModel.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OFFSET_MS = 60 * 60 * 1000;
const BATCH_SIZE = 100;
const APPLY = process.argv.includes("--apply");
const BACKUP_PATH = path.join(__dirname, "date-of-birth-migration-backup.json");

const isAffected = (date) =>
  date.getUTCHours() === 23 &&
  date.getUTCMinutes() === 0 &&
  date.getUTCSeconds() === 0 &&
  date.getUTCMilliseconds() === 0;

const main = async () => {
  await mongoose.connect(process.env.MONGODB_URL);

  const candidates = await User.find({
    dateOfBirth: { $exists: true, $ne: null },
    $expr: { $eq: [{ $hour: "$dateOfBirth" }, 23] },
  })
    .select("_id email name username dateOfBirth")
    .lean();

  // Defensive: only exact 23:00:00.000 UTC records are touched.
  const affected = candidates.filter((user) =>
    isAffected(new Date(user.dateOfBirth)),
  );

  console.log("=== dateOfBirth migration ===");
  console.log(`mode            : ${APPLY ? "APPLY (writes)" : "DRY RUN"}`);
  console.log(`candidates @23h : ${candidates.length}`);
  console.log(`exact 23:00 UTC : ${affected.length}`);

  if (!affected.length) {
    console.log("Nothing to do.");
    return;
  }

  for (const user of affected.slice(0, 10)) {
    const stored = new Date(user.dateOfBirth);
    const fixed = new Date(stored.getTime() + OFFSET_MS);
    console.log(
      `  ${stored.toISOString()} -> ${fixed
        .toISOString()
        .slice(0, 10)}  ${user.name || user.username || user.email}`,
    );
  }

  if (!APPLY) {
    console.log("\nDry run only. Re-run with --apply to write changes.");
    return;
  }

  fs.writeFileSync(
    BACKUP_PATH,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        records: affected.map((user) => ({
          id: String(user._id),
          dateOfBirth: new Date(user.dateOfBirth).toISOString(),
        })),
      },
      null,
      2,
    ),
    "utf8",
  );
  console.log(`\nBackup written: ${BACKUP_PATH}`);

  let updated = 0;
  for (let i = 0; i < affected.length; i += BATCH_SIZE) {
    const batch = affected.slice(i, i + BATCH_SIZE);
    const operations = batch.map((user) => {
      const stored = new Date(user.dateOfBirth);
      return {
        updateOne: {
          filter: { _id: user._id },
          update: { $set: { dateOfBirth: new Date(stored.getTime() + OFFSET_MS) } },
        },
      };
    });
    const result = await User.bulkWrite(operations, { ordered: false });
    updated += result.modifiedCount;
    console.log(`  batch ${Math.floor(i / BATCH_SIZE) + 1}: ${result.modifiedCount} updated`);
  }

  console.log(`\nDone. ${updated} records updated.`);

  const remaining = await User.countDocuments({
    dateOfBirth: { $exists: true, $ne: null },
    $expr: { $eq: [{ $hour: "$dateOfBirth" }, 23] },
  });
  console.log(`Remaining @23h after migration: ${remaining}`);
};

main()
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
