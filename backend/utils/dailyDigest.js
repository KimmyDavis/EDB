import { User } from "../models/usersModel.js";
import { Event } from "../models/eventsModel.js";
import { Mass } from "../models/massModel.js";
import { Scripture } from "../models/scriptureModel.js";
import {
  dispatchToUser,
  dispatchToMany,
  dispatchToAll,
} from "./pushHelper.js";
import { pickSongOfTheDay } from "./songOfTheDay.js";
import {
  utcMidnightOfLocalDay,
  startOfUtcDay,
  addDays,
} from "./appTime.js";

const DAY_MS = 24 * 60 * 60 * 1000;

const getBirthdayParts = (user) => {
  if (user.dateOfBirth) {
    const date = new Date(user.dateOfBirth);
    if (!Number.isNaN(date.getTime())) {
      return { day: date.getUTCDate(), month: date.getUTCMonth() };
    }
  }
  if (typeof user.birthdate === "string") {
    const parts = user.birthdate.split("/");
    if (parts.length === 2) {
      const day = Number(parts[0]);
      const month = Number(parts[1]);
      if (day >= 1 && day <= 31 && month >= 1 && month <= 12) {
        return { day, month: month - 1 };
      }
    }
  }
  return null;
};

const eventCountdown = (days) => {
  if (days === 0) return "It's today — don't miss it.";
  if (days === 1) return "It's tomorrow — don't miss it.";
  return `It's in ${days} days — don't miss it.`;
};

/*
runDailyDigest
does: the daily 7am routine. Birthday announcements, a within-a-week event
      reminder, today's mass, and today's scripture. Also prunes scripture
      entries older than a week. Never throws to the caller.
returns: a per-activity summary.
*/
const runDailyDigest = async () => {
  const summary = {
    birthdays: 0,
    event: false,
    mass: false,
    scripture: false,
    cleanedScriptures: 0,
  };

  const now = new Date();
  const today = utcMidnightOfLocalDay(now);
  const tomorrow = addDays(today, 1);
  const todayDay = today.getUTCDate();
  const todayMonth = today.getUTCMonth();

  // 0 — pick the song of the day (stored only, not pushed)
  await pickSongOfTheDay(now).catch(() => null);

  // 1 & 2 — birthdays
  const users = await User.find({})
    .select("_id name username image dateOfBirth birthdate")
    .lean();
  const allIds = users.map((user) => String(user._id));

  const celebrants = users.filter((user) => {
    const parts = getBirthdayParts(user);
    return parts && parts.day === todayDay && parts.month === todayMonth;
  });

  for (const person of celebrants) {
    const name = person.name || person.username || "a member";
    const image = person.image || undefined;
    const others = allIds.filter((id) => id !== String(person._id));

    if (others.length) {
      await dispatchToMany(
        { userIds: others },
        {
          title: `🎂 Happy Birthday, ${name}!`,
          body: `The community of Boumerdes wishes ${name} a happy birthday.`,
          image,
          icon: image,
          tag: `birthday-${person._id}`,
          data: { url: "/home/notifications" },
          ttl: 60 * 60 * 24,
        },
      );
      summary.birthdays += 1;
    }

    await dispatchToUser(String(person._id), {
      title: `Hey, ${name}`,
      body: "The community of boumerdes wishes you a happy birthday",
      image,
      icon: image,
      tag: `birthday-self-${person._id}`,
      data: { url: "/home/notifications" },
      ttl: 60 * 60 * 24,
    });
    summary.birthdays += 1;
  }

  // 3 — upcoming event within a week
  const event = await Event.findOne({ date: { $gte: today } })
    .sort({ date: 1 })
    .lean();
  if (event?.date) {
    const eventDay = startOfUtcDay(new Date(event.date));
    const days = Math.round((eventDay - today) / DAY_MS);
    if (days >= 0 && days <= 7) {
      await dispatchToAll({
        title: event.title || "Upcoming event",
        body: eventCountdown(days),
        image: event.banner || undefined,
        icon: event.banner || undefined,
        tag: `event-reminder-${event._id}`,
        data: { url: `/home/events/event/${event._id}` },
        ttl: 60 * 60 * 24,
      });
      summary.event = true;
    }
  }

  // 4 — mass today
  const mass = await Mass.findOne({
    date: { $gte: today, $lt: tomorrow },
  }).lean();
  if (mass) {
    await dispatchToAll({
      title: mass.title || "Holy Mass today",
      body: "Spare some time and come connect with God today",
      tag: `mass-today-${mass._id}`,
      data: { url: `/home/mass/${mass._id}` },
      ttl: 60 * 60 * 24,
    });
    summary.mass = true;
  }

  // 5 — scripture of the day
  const scripture = await Scripture.findOne({
    date: { $gte: today, $lt: tomorrow },
  }).lean();
  if (scripture) {
    const body = [scripture.body, scripture.devotional]
      .filter(Boolean)
      .join("\n\n");
    await dispatchToAll({
      title: scripture.scripture || "Scripture of the day",
      body,
      tag: `scripture-${scripture._id}`,
      data: { url: "/home/notifications" },
      ttl: 60 * 60 * 24,
    });
    summary.scripture = true;
  }

  // prune scriptures older than a week
  const sevenDaysAgo = new Date(today.getTime() - 7 * DAY_MS);
  const cleanup = await Scripture.deleteMany({
    date: { $lt: sevenDaysAgo },
  });
  summary.cleanedScriptures = cleanup.deletedCount;

  return summary;
};

export { runDailyDigest };
