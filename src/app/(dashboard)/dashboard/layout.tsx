"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard } from "lucide-react";
import { useTheme } from "@/components/layout/theme-provider";
import { authClient } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/action";
import { BANNER_CONFIG } from "@/lib/banners";
import {
  defaultDashboardPath,
  normalizeRole,
  roleLabel,
  sidebarForRole,
  type NavItem,
  type Role,
} from "@/lib/dashboard";
import { cn } from "@/lib/utils";
import { isPremium } from "@/lib/planLimits";
import { PlanBadge } from "@/components/PlanBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

function getInitials(name?: string | null) {
  const safe = typeof name === "string" ? name.trim() : "";
  if (!safe) return "U";
  return (
    safe
      .split(/\s+/)
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  );
}

type SidebarProps = {
  name?: string | null;
  image?: string | null;
  role: Role;
  premium: boolean;
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
  onSignOut: () => void;
};

function SidebarContent({
  name,
  image,
  role,
  premium,
  items,
  pathname,
  onNavigate,
  onSignOut,
}: SidebarProps) {
  const safeName = typeof name === "string" && name.trim() ? name : "User";
  const roleText = roleLabel(role);
  const subtitle =
    role === "mentor" ? `${roleText} · ${premium ? "Pro" : "Free"}` : roleText;

  return (
    <div className="flex h-full flex-col overflow-y-auto p-4 pt-5 pb-10">
      <Link
        href="/"
        className="flex items-center gap-2 px-1"
        onClick={onNavigate}
      >
        <Image
          src={BANNER_CONFIG.navbarLogo}
          alt="MentorLagbe logo"
          width={120}
          height={120}
          priority
          className="h-10 w-auto rounded-lg object-contain"
        />
      </Link>

      <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#f1f0fe] px-3 py-2.5 dark:bg-accent/60">
        <Avatar className="size-11">
          {image ? <AvatarImage src={image} alt={safeName} /> : null}
          <AvatarFallback className="bg-indigo-500 text-base font-semibold text-white">
            {getInitials(safeName)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-foreground">{safeName}</p>
          {premium && (
            <div className="mt-0.5">
              <PlanBadge plan="pro" className="px-1.5 py-0 text-[10px]" />
            </div>
          )}
          <p className="truncate text-xs font-medium text-indigo-500 dark:text-indigo-300">
            {subtitle}
          </p>
        </div>
      </div>

      <nav className="mt-6 flex flex-col gap-1.5">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "rounded-lg px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-[#eff1fe] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                  : "font-medium text-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 dark:text-indigo-300/80 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-200"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onSignOut}
        className="mt-auto rounded-lg px-3 py-2 text-left text-sm font-medium text-red-500 transition-colors hover:text-red-600 dark:text-red-400 dark:hover:text-red-300"
      >
        Sign Out
      </button>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen bg-[#f6f4fe] dark:bg-background">
      <div className="hidden w-60 shrink-0 flex-col gap-4 border-r border-border/60 bg-card p-4 md:flex">
        <Skeleton className="h-8 w-40 rounded-lg" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-full rounded-lg" />
          ))}
        </div>
      </div>
      <div className="flex-1">
        <div className="h-14 border-b border-border/60 bg-card" />
        <div className="space-y-4 p-6 md:p-8">
          <Skeleton className="h-7 w-56 rounded-lg" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-[88px] w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const pathname = usePathname();
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const role = normalizeRole(user?.role);
  const items = sidebarForRole(role);
  const active = items.find((item) => item.href === pathname);
  const allowed = items.some((item) => item.href === pathname);

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace("/signin");
      return;
    }
    if (!allowed) router.replace(defaultDashboardPath());
  }, [isPending, session, allowed, router]);

  const handleSignOut = async () => {
    await authClient.signOut();
    clearTokenCache();
    router.push("/signin");
  };

  if (isPending || !user) return <DashboardSkeleton />;

  const premium = isPremium(user);
  const title =
    pathname === "/dashboard/users"
      ? "User Management"
      : pathname === "/dashboard/overview"
        ? `${roleLabel(role)} Overview`
        : (active?.label ?? "Dashboard");

  return (
    <>
      <div className="flex min-h-screen bg-[#f6f4fe] dark:bg-background">
        <aside
          className={cn(
            "sticky top-0 hidden h-screen w-60 shrink-0 border-r border-border/60 bg-card md:block",
            !sidebarOpen && "md:hidden"
          )}
        >
          <SidebarContent
            name={user.name}
            image={user.image}
            role={role}
            premium={premium}
            items={items}
            pathname={pathname}
            onSignOut={handleSignOut}
          />
        </aside>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="w-[18rem] max-w-[85vw] p-0" showCloseButton={false}>
            <SheetHeader className="sr-only">
              <SheetTitle>Dashboard menu</SheetTitle>
            </SheetHeader>
            <SidebarContent
              name={user.name}
              image={user.image}
              role={role}
              premium={premium}
              items={items}
              pathname={pathname}
              onNavigate={() => setMenuOpen(false)}
              onSignOut={handleSignOut}
            />
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-card px-3 sm:px-4">
            <button
              type="button"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent md:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Open sidebar menu"
            >
              <LayoutDashboard className="size-5" />
            </button>
            <button
              type="button"
              className="hidden size-10 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent md:inline-flex"
              onClick={() => setSidebarOpen((open) => !open)}
              aria-label="Toggle sidebar"
            >
              <LayoutDashboard className="size-5" />
            </button>

            {/* Flex title avoids overlap with buttons/avatar on small screens. */}
            <h1 className="min-w-0 flex-1 truncate text-center text-sm font-semibold text-foreground md:text-base">
              {title}
            </h1>

            <Link
              href="/dashboard/profile"
              className="shrink-0"
              aria-label="Update profile"
            >
              <Avatar className="size-9 sm:size-10">
                {user.image ? (
                  <AvatarImage src={user.image} alt={user.name ?? "User"} />
                ) : null}
                <AvatarFallback className="bg-indigo-500 text-xs font-semibold text-white">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
            </Link>
          </header>

          <main className="min-w-0 flex-1 overflow-x-hidden px-3 py-5 sm:px-4 md:px-6 md:pt-10 md:pb-8">
            {children}
          </main>
        </div>

        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="fixed right-4 bottom-4 z-40 flex items-center gap-1.5 rounded-full border border-border/60 bg-card px-3 py-1.5 text-[11px] font-medium text-foreground shadow-lg"
        >
          <span className="size-2 rounded-full bg-foreground" />
          Light / Dark
        </button>
      </div>
    </>
  );
}
