"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";

const formatDate = (value) => {
  const date = new Date(value);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

export default function EventCard({ event, onOpen, index = 0 }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { type: "spring", stiffness: 100, damping: 12 },
        },
      }}
      custom={index}
    >
      <Card
        onClick={onOpen}
        className="flex h-full cursor-pointer flex-col overflow-hidden border border-slate-200/50 bg-[#fff5] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-theme-gold/60 hover:shadow-lg active:translate-y-0"
      >
        {event.banner && (
          <div className="relative mb-4 aspect-[3/1] w-full overflow-hidden rounded-md">
            <Image
              src={event.banner}
              alt={`${event.title} banner`}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 300px"
              className="object-cover"
            />
          </div>
        )}
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-theme-gold">
            {formatDate(event.date)}
          </p>
          <h3 className="mt-2 line-clamp-2 text-base font-bold text-slate-900">
            {event.title}
          </h3>
        </div>

        <div className="grow space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-theme-gold/70" />
            <span>{formatDate(event.date)}</span>
          </div>

          {event.venue && (
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-theme-gold/70" />
              <span className="truncate">{event.venue}</span>
            </div>
          )}

          {event.deadline && (
            <div className="flex items-center gap-2 border-t border-slate-200/50 pt-1">
              <Clock className="h-3.5 w-3.5 shrink-0 text-orange-500" />
              <span className="font-semibold text-orange-600">
                Deadline: {formatDate(event.deadline)}
              </span>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
