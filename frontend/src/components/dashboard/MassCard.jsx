"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import MassShare from "@/components/massComponents/MassShare";

const formatDate = (value) => {
  const date = new Date(value);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

export default function MassCard({ mass, variant = "current" }) {
  const router = useRouter();
  const isCurrent = variant === "current";
  const accent = isCurrent ? "text-theme-gold" : "text-slate-500";
  const route = `/home/mass/${mass?._id || mass?.code || ""}`;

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
        onClick={() => router.push(route)}
        className={`cursor-pointer bg-[#fff5] p-6 transition-all ${
          isCurrent
            ? "border-theme-gold/30 hover:border-theme-gold/60 hover:shadow-lg"
            : "border-slate-200/50 hover:border-slate-300 hover:shadow-lg"
        }`}
      >
        <div className="mb-6">
          <p className={`text-xs font-semibold uppercase tracking-wider ${accent}`}>
            {formatDate(mass.date)}
          </p>
          <h3 className="mt-1 text-xl font-bold text-slate-900">{mass.title}</h3>
        </div>

        <div className="flex justify-end">
          <div onClick={(event) => event.stopPropagation()}>
            <MassShare massId={mass._id} iconOnly={true} />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
