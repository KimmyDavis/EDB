"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ExternalLink, Music } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const SERVICE_LABELS = {
  catholic: "Catholic",
  evangelical: "Evangelical",
  both: "Catholic & Evangelical",
};

export default function SongOfTheDayCard({ song }) {
  const router = useRouter();
  if (!song) return null;

  const firstLink = (song.links || []).find((link) =>
    String(link || "").trim(),
  );
  const serviceLabel = SERVICE_LABELS[song.service];

  const showsCategory =
    song.service === "evangelical" || song.service === "both";
  const showsSections =
    song.service === "catholic" || song.service === "both";
  const sections = (
    Array.isArray(song.sections) && song.sections.length
      ? song.sections
      : song.section
        ? [song.section]
        : []
  ).filter(Boolean);

  return (
    <motion.div
      variants={{
        idle: { y: 0 },
        hover: {
          y: -4,
          transition: { type: "spring", stiffness: 300, damping: 20 },
        },
      }}
      initial="idle"
      whileHover="hover"
    >
      <Card
        onClick={() => router.push(`/home/songs/${song.code}`)}
        className="h-full cursor-pointer bg-[#fff5] border-theme-gold/30 transition-all hover:border-theme-gold/60 hover:shadow-lg"
      >
        <CardContent className="flex h-full flex-col gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-theme-gold">
          <Music className="h-4 w-4" />
          Song of the Day
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          {serviceLabel && (
            <Badge
              variant="outline"
              className="border-theme-gold/40 text-theme-gold"
            >
              {serviceLabel}
            </Badge>
          )}
          {showsCategory && song.category && (
            <Badge variant="secondary" className="capitalize">
              {song.category}
            </Badge>
          )}
          {showsSections &&
            sections.map((section) => (
              <Badge
                key={section}
                variant="ghost"
                className="capitalize text-slate-700"
              >
                {section}
              </Badge>
            ))}
        </div>

        <div className="min-w-0">
          <Link
            href={`/home/songs/${song.code}`}
            onClick={(event) => event.stopPropagation()}
            className="text-xl font-bold text-slate-900 hover:underline"
          >
            {song.title || "Untitled song"}
          </Link>
          {song.key && (
            <p className="mt-1 text-sm text-slate-600">Key {song.key}</p>
          )}
        </div>

        {firstLink && (
          <div className="mt-auto flex justify-end">
            <a
              href={firstLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="flex items-center gap-1 text-sm font-medium text-theme-gold hover:underline"
            >
              <ExternalLink className="h-4 w-4" />
              Listen
            </a>
          </div>
        )}
      </CardContent>
    </Card>
    </motion.div>
  );
}
