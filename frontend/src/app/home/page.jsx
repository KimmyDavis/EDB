"use client";

import { useMemo } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useQueryMassQuery } from "@/features/mass/massApiSlice";
import { useQueryEventsQuery } from "@/features/events/eventsApiSlice";
import { useQueryScripturesQuery } from "@/features/scriptures/scripturesApiSlice";
import { useQueryRealUsersQuery } from "@/features/users/usersApiSlice";
import { useQuerySongOfTheDayQuery } from "@/features/songOfTheDay/songOfTheDayApiSlice";
import {
  getLegacyBirthdateParts,
  isBirthdayToday,
} from "@/lib/date-of-birth";
import { isTestAccount } from "@/lib/admin-user-rules";
import {
  currentDate,
  currentTimeMs,
  localDayKey,
  utcDayKey,
} from "@/lib/date";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import MassCard from "@/components/dashboard/MassCard";
import EventCard from "@/components/dashboard/EventCard";
import WordOfTheDayCard from "@/components/dashboard/WordOfTheDayCard";
import TodayBirthdaysStrip from "@/components/dashboard/TodayBirthdaysStrip";
import SongOfTheDayCard from "@/components/dashboard/SongOfTheDayCard";

export default function Home() {
  const router = useRouter();

  const { data: massData, isLoading: isMassLoading, isError: isMassError } =
    useQueryMassQuery({});
  const {
    data: eventsData,
    isLoading: isEventsLoading,
    isError: isEventsError,
    error,
  } = useQueryEventsQuery({});
  const { data: scriptureData } = useQueryScripturesQuery();
  const { data: usersData } = useQueryRealUsersQuery();
  const { data: songData } = useQuerySongOfTheDayQuery();

  const masses = useMemo(() => massData?.mass || [], [massData]);
  const events = useMemo(() => eventsData?.events || [], [eventsData]);
  const scriptures = useMemo(
    () => scriptureData?.scriptures || [],
    [scriptureData],
  );
  const users = useMemo(() => usersData?.users || [], [usersData]);

  const todayLocalKey = useMemo(() => localDayKey(currentDate()), []);

  const { featuredMasses, massLabel } = useMemo(() => {
    const today = localDayKey(currentDate());
    const withDay = (masses || [])
      .filter((mass) => mass?.date)
      .map((mass) => ({ mass, day: localDayKey(mass.date) }));

    const todayMasses = withDay.filter((item) => item.day === today);
    if (todayMasses.length) {
      return {
        featuredMasses: todayMasses
          .map((item) => item.mass)
          .sort((a, b) => new Date(a.date) - new Date(b.date)),
        massLabel: "Today's Mass",
      };
    }

    const future = withDay.filter((item) => item.day > today);
    if (future.length) {
      const earliest = future.map((item) => item.day).sort()[0];
      return {
        featuredMasses: future
          .filter((item) => item.day === earliest)
          .map((item) => item.mass)
          .sort((a, b) => new Date(a.date) - new Date(b.date)),
        massLabel: "Upcoming Mass",
      };
    }

    if (!masses.length) return { featuredMasses: [], massLabel: null };

    const latestUpdated = masses.reduce((latest, mass) => {
      const a = new Date(latest.updatedAt || 0).getTime();
      const b = new Date(mass.updatedAt || 0).getTime();
      return b > a ? mass : latest;
    }, masses[0]);

    return { featuredMasses: [latestUpdated], massLabel: "Previous Mass" };
  }, [masses]);

  const upcomingEvents = useMemo(() => {
    const now = currentTimeMs();
    return events
      .filter((event) => new Date(event.date).getTime() > now)
      .sort((a, b) => {
        const diff = new Date(a.date) - new Date(b.date);
        if (diff !== 0) return diff;
        return new Date(a.deadline || a.date) - new Date(b.deadline || b.date);
      })
      .slice(0, 3);
  }, [events]);

  const wordOfTheDay = useMemo(
    () =>
      scriptures.find((entry) => utcDayKey(entry.date) === todayLocalKey) ||
      null,
    [scriptures, todayLocalKey],
  );

  const todayBirthdays = useMemo(() => {
    const now = currentDate();
    return users
      .filter((user) => !isTestAccount(user))
      .filter((user) => {
        if (isBirthdayToday(user?.dateOfBirth, now)) return true;
        const legacy = getLegacyBirthdateParts(user?.birthdate);
        return (
          legacy &&
          legacy.day === now.getDate() &&
          legacy.month === now.getMonth()
        );
      });
  }, [users]);

  const song = songData?.song || null;

  return (
    <motion.div
      className="home relative bg-theme-gold w-full min-h-screen px-4 py-8 md:px-8 md:py-12"
      style={{
        background:
          "linear-gradient(135deg, rgba(217,119,6,0.05) 0%, rgba(217,119,6,0.02) 100%)",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Image
        src="/images/backgrounds/groovepaper.png"
        width={1000}
        height={1000}
        alt="square fabric image background"
        className="fixed top-0 left-0 w-full h-screen object-cover z-0"
      />

      <div className="relative z-10 max-w-7xl mx-auto space-y-8">
        <WordOfTheDayCard entry={wordOfTheDay} />
        <TodayBirthdaysStrip users={todayBirthdays} />

        {(isMassLoading || featuredMasses.length > 0) && (
          <section className="space-y-3">
            {isMassLoading ? (
              <div className="grid md:grid-cols-2 gap-6">
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : isMassError ? (
              <ErrorCard message="Error loading masses" />
            ) : (
              <>
                <SectionHeading
                  dotClass={
                    massLabel === "Previous Mass"
                      ? "bg-slate-400"
                      : "bg-theme-gold"
                  }
                  label={massLabel}
                />
                <div className="grid md:grid-cols-2 gap-6">
                  {featuredMasses.map((mass) => (
                    <MassCard
                      key={mass._id || mass.code}
                      mass={mass}
                      variant={
                        massLabel === "Previous Mass" ? "previous" : "current"
                      }
                    />
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {(isEventsLoading || upcomingEvents.length > 0) && (
          <section className="space-y-4">
            <SectionHeading dotClass="bg-theme-gold" label="Upcoming Events" />
            {isEventsLoading ? (
              <div className="grid gap-4 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : isEventsError && error?.status !== 404 ? (
              <ErrorCard message="Error loading events" />
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                {upcomingEvents.map((event, index) => (
                  <EventCard
                    key={event._id}
                    event={event}
                    index={index}
                    onOpen={() =>
                      router.push(`/home/events/event/${event._id}`)
                    }
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {song && (
          <div className="grid md:grid-cols-2 gap-6">
            <SongOfTheDayCard song={song} />
          </div>
        )}
      </div>
    </motion.div>
  );
}

function SectionHeading({ dotClass, label }) {
  return (
    <h2 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${dotClass}`} />
      {label}
    </h2>
  );
}

function SkeletonCard() {
  return (
    <Card className="bg-[#fff5] border-slate-200/50 p-6">
      <Skeleton className="h-24" />
    </Card>
  );
}

function ErrorCard({ message }) {
  return (
    <Card className="bg-red-50/50 border-red-200 p-6">
      <div className="flex items-center gap-3 text-red-700">
        <AlertCircle className="w-5 h-5" />
        <p className="text-sm font-medium">{message}</p>
      </div>
    </Card>
  );
}
