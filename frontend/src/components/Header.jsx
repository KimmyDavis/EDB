"use client";
import { useRouter, usePathname } from "next/navigation";
import useAuth from "@/hooks/use-auth";
import { SidebarTrigger } from "./ui/sidebar";
import { Menu } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import Image from "next/image";
import usePublicRoute from "@/hooks/use-public-route";
import { authClient } from "@/lib/authClient";
import useUnreadNotifications from "@/hooks/use-unread-notifications";
import ProfileAvatar from "@/components/profile/ProfileAvatar";

const isProjectorRoute = (pathname = "") =>
  /^\/home\/mass\/[^/]+\/projector-view\/?$/.test(pathname);

const Header = () => {
  const isMobile = useIsMobile();
  const router = useRouter();
  const pathname = usePathname();
  const isPublicRoute = usePublicRoute();
  const { isEditor } = useAuth();
  const { data, isPending } = authClient.useSession();
  const hasSession = !!data?.session;
  const { hasUnread } = useUnreadNotifications({
    enabled: hasSession && !isPublicRoute,
  });

  if (isPublicRoute && (isPending || !hasSession)) return null;
  if (isProjectorRoute(pathname)) return null;

  return (
    <div className="relative overflow-hidden bg-theme-gold w-full h-16 text-primary-foreground flex flex-row items-center py-12 select-none">
      <h1
        className="text-3xl z-10 font-bold cursor-pointer pl-5"
        onClick={isEditor ? () => router.push("/home") : () => {}}
      >
        EDB
      </h1>
      <Image
        src="/images/logo.svg"
        loading="eager"
        width={500}
        height={500}
        alt="eglise de boumerdes logo"
        className={`absolute top-0 ${
          isMobile ? "left-0" : "right-0"
        } backdrop-brightness-110 w-24 rotate-12`}
      />
      <div className="z-10 ml-auto flex items-center gap-5 pr-5">
        {data?.user && (
          <ProfileAvatar
            user={data.user}
            size={38}
            onClick={() => router.push("/home/profile")}
          />
        )}
        <div className="relative">
          <SidebarTrigger
            icon={<Menu className="scale-150" />}
            className="h-10 w-10 rounded-full cursor-pointer bg-theme-cream p-2 text-white shadow-sm ring-2 ring-white/30 hover:bg-theme-gold/90"
          />
          {hasUnread && (
            <span className="pointer-events-none absolute right-0 top-0 h-2 w-2 rounded-full bg-red-500 ring-2 ring-theme-gold" />
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
