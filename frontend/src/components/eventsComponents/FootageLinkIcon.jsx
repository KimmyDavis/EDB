"use client";

import { Link as LinkIcon } from "lucide-react";
import { SiGooglephotos, SiTelegram } from "react-icons/si";

export const getFootageKind = (url) => {
  let host = "";
  try {
    host = new URL(url).host.toLowerCase();
  } catch {
    host = String(url || "").toLowerCase();
  }

  if (host.includes("photos.google.com") || host.includes("photos.app.goo.gl")) {
    return "google-photos";
  }
  if (
    host.includes("t.me") ||
    host.includes("telegram.me") ||
    host.includes("telegram.dog")
  ) {
    return "telegram";
  }
  return "link";
};

export default function FootageLinkIcon({ url, className }) {
  const kind = getFootageKind(url);
  if (kind === "google-photos") return <SiGooglephotos className={className} />;
  if (kind === "telegram") return <SiTelegram className={className} />;
  return <LinkIcon className={className} />;
}
