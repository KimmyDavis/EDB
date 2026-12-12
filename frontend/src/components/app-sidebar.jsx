"use client";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import { Pencil } from "lucide-react";
import { Plus } from "lucide-react";
import { Church } from "lucide-react";
import { Music } from "lucide-react";
import { Home } from "lucide-react";
import { Button } from "./ui/button";
import { useRouter, usePathname } from "next/navigation";
import { authClient } from "@/lib/authClient";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import { Tent } from "lucide-react";
import { Building } from "lucide-react";
import { LayoutDashboard } from "lucide-react";
import { Cake } from "lucide-react";
import { Bell } from "lucide-react";
import { Settings } from "lucide-react";
import { LogOut } from "lucide-react";
import { BookOpen } from "lucide-react";
import { ListMusic } from "lucide-react";
import usePublicRoute, { isProjectorRoutePath } from "@/hooks/use-public-route";
import useUnreadNotifications from "@/hooks/use-unread-notifications";
import { canAccessRole } from "@/lib/roles";
import { ADMIN_HUB_PATH } from "@/constants/admin-actions";

const endpoints = [
  {
    title: "Home",
    path: "/home/",
    icon: <Home />,
    role: "user",
  },
  {
    title: "Masses",
    path: "/home/mass",
    icon: <Church />,
    role: "user",
  },
  {
    title: "Create Mass",
    path: "/home/mass/mass-editor/new",
    icon: <Pencil />,
    role: "liturgy",
  },
  {
    title: "Songs",
    path: "/home/songs",
    icon: <Music />,
    role: "user",
  },
  {
    title: "Playlists",
    path: "/home/playlists",
    icon: <ListMusic />,
    role: "user",
  },
  {
    title: "Add song",
    path: "/home/songs/song-editor/new",
    icon: <Plus />,
    role: "liturgy",
  },
  {
    title: "Events",
    path: "/home/events",
    icon: <Building />,
    role: "user",
  },
  {
    title: "New event",
    path: "/home/events/create-event",
    icon: <Tent />,
    role: "media",
  },
  {
    title: "Birthdays",
    path: "/home/birthdays",
    icon: <Cake />,
    role: "media",
  },
  {
    title: "Scripture of the Day",
    path: "/home/scriptures",
    icon: <BookOpen />,
    role: "liturgy",
  },
  {
    title: "Admin Actions",
    path: ADMIN_HUB_PATH,
    icon: <LayoutDashboard />,
    role: "admin",
  },
];

export function AppSidebar() {
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isPublicRoute = usePublicRoute();
  const pathname = usePathname();
  const { data, isPending } = authClient.useSession();
  const hasSession = !!data?.session;
  const { user } = data || {};
  const userRole = user?.role;
  const { hasUnread } = useUnreadNotifications({
    enabled: hasSession && !isPublicRoute,
  });

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    [],
  );

  const activePath = useMemo(() => {
    const matches = endpoints.filter((endp) =>
      endp.path === "/home/"
        ? pathname === "/home" || pathname === "/home/"
        : pathname === endp.path || pathname.startsWith(`${endp.path}/`),
    );
    return (
      matches.sort((a, b) => b.path.length - a.path.length)[0]?.path ?? null
    );
  }, [pathname]);

  if (isPublicRoute && (isPending || !hasSession)) return null;
  if (isProjectorRoutePath(pathname)) return null;

  const handleNavigate = (path) => {
    router.push(path);
    setOpenMobile(false);
  };

  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onRequest: () => {
          setIsLoggingOut(true);
        },
        onSuccess: () => {
          router.push("/");
          setIsLoggingOut(false);
        },
        onError: () => {
          toast("Failed to logout. please try again.");
          setIsLoggingOut(false);
        },
      },
    });
  };
  return (
    <Sidebar
      side="left"
      variant="inset"
      collapsible="offcanvas"
      className="bg-theme-cream px-0"
    >
      <SidebarHeader className="bg-theme-cream">
        <div className="flex w-full items-center justify-between">
          <h1 className="h1 font-bold text-xl text-theme-gold">EDB</h1>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleNavigate("/home/notifications")}
              aria-label="Notifications"
              className="relative flex h-8 w-8 items-center justify-center rounded-full text-primary transition hover:bg-theme-gold/30"
            >
              <Bell className="h-5 w-5" />
              {hasUnread && (
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-theme-cream" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("/home/settings")}
              aria-label="Settings"
              className={`flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-theme-gold/30 ${
                pathname === "/home/settings"
                  ? "bg-theme-gold/30 text-primary"
                  : "text-primary"
              }`}
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="bg-theme-cream px-0">
        <SidebarGroup className="px-0">
          <SidebarGroupLabel className="text-primary">Go to</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="endpoints flex flex-col">
              {endpoints.map((endp, i) => {
                if (!canAccessRole(userRole, endp.role)) return;
                const isActive = endp.path === activePath;
                return (
                  <Button
                    key={endp.title + i}
                    onClick={() => handleNavigate(endp.path)}
                    className={`rounded-none py-7 flex flex-row ${
                      isActive
                        ? "bg-theme-gold text-white"
                        : "bg-theme-gold/50 hover:bg-theme-gold/30"
                    }`}
                  >
                    <span className="text-primary">{endp.icon}</span>
                    <span className="ml-3 mr-auto">{endp.title}</span>
                  </Button>
                );
              })}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup />
      </SidebarContent>
      <SidebarFooter className="bg-theme-cream p-0">
        <div className="usr flex flex-col text-primary p-0">
          <span className="text-base font-medium" suppressHydrationWarning>
            {todayLabel}
          </span>
          <Button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="mt-5 gap-2 rounded-none justify-self-end py-6 text-base bg-theme-gold hover:bg-theme-gold/60"
          >
            <LogOut className="h-4 w-4" />
            {isLoggingOut ? "Logging out..." : "Logout"}
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
