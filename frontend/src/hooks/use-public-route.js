"use client";

import { usePathname } from "next/navigation";

export function isPublicRoutePath(pathname = "") {
  return (
    pathname === "/" ||
    pathname === "/auth/sign-up" ||
    pathname === "/auth/forgot-password" ||
    /^\/home\/mass\/[^/]+\/?$/.test(pathname) ||
    /^\/home\/mass\/view-mass\/[^/]+\/?$/.test(pathname) ||
    /^\/home\/playlists\/[^/]+\/?$/.test(pathname) ||
    /^\/home\/events\/event\/[^/]+\/?$/.test(pathname)
  );
}

export function isProjectorRoutePath(pathname = "") {
  return (
    /^\/home\/mass\/[^/]+\/projector-view\/?$/.test(pathname) ||
    /^\/home\/playlists\/[^/]+\/projector-view\/?$/.test(pathname)
  );
}

export default function usePublicRoute() {
  const pathname = usePathname();
  return isPublicRoutePath(pathname);
}
