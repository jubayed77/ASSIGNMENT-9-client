"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { useTheme } from "@/components/layout/theme-provider";
import { authClient } from "@/lib/auth-client";
import {
  defaultDashboardPath,
  navForRole,
  normalizeRole,
  roleLabel,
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

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  );
}

type SidebarProps = {
  name: string;
  image?: string | null;
  role: Role;
  premium: boolean;
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
  onSignOut: () => void;
};

/** Logo + user card + nav + sign out — reused by desktop bar and mobile sheet. */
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
  const roleText = roleLabel(role);
  const subtitle =
    role === "mentor" ? `${roleText} · ${premium ? "Pro" : "Free"}` : roleText;

  return (
    <div className="flex h-full flex-col p-4 pt-5 pb-10">
      {/* Logo */}
      <Link
        href="/"
        className="flex items-center gap-4 px-1"
        onClick={onNavigate}
      >
        <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-sm shadow-indigo-500/30">
          <span className="text-lg font-bold text-white">M</span>
        </div>
        <span className="text-[22px] font-bold tracking-tight text-foreground">
          MentorLagbe
        </span>
      </Link>

      {/* Signed-in user */}
      <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#f1f0fe] px-3 py-2.5 dark:bg-accent/60">
        <Avatar className="size-11">
          {image ? <AvatarImage src={image} alt={name} /> : null}
          <AvatarFallback className="bg-indigo-500 text-base font-semibold text-white">
            {getInitials(name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-[15px] font-semibold text-foreground">{name}</p>
            {premium && <PlanBadge plan="pro" className="px-1.5 py-0 text-[10px]" />}
          </div>
          <p className="truncate text-xs font-medium text-indigo-500 dark:text-indigo-300">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Navigation */}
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

      {/* Sign out */}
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
  const items = navForRole(role);
  const active = items.find((item) => item.href === pathname);
  const allowed = items.some((item) => item.href === pathname);

  // No session → sign in. Wrong role for this page → own role default.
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
    router.push("/signin");
  };

  if (isPending || !user) return <DashboardSkeleton />;

  const premium = isPremium(user);
  const title =
    pathname === "/dashboard/users"
      ? "User Management"
      : active?.label === "Overview"
        ? `${roleLabel(role)} Overview`
        : (active?.label ?? "Dashboard");

  return (
    <>
      <div className="flex min-h-screen bg-[#f6f4fe] dark:bg-background">
        {/* Desktop sidebar */}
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

        {/* Mobile sidebar */}
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="w-60!" showCloseButton={false}>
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

        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center border-b border-border/60 bg-card px-4">
            <button
              type="button"
              className="mr-2 text-muted-foreground md:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
            <button
              type="button"
              className="mr-2 hidden text-muted-foreground md:block"
              onClick={() => setSidebarOpen((open) => !open)}
              aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
            >
              <Menu className="size-5" />
            </button>

            <h1 className="pointer-events-none absolute left-1/2 max-w-[50%] -translate-x-1/2 truncate text-sm font-semibold text-foreground md:text-base">
              {title}
            </h1>

            <Link
              href="/dashboard/profile"
              className="ml-auto"
              aria-label="Update profile"
            >
              <Avatar>
                {user.image ? (
                  <AvatarImage src={user.image} alt={user.name} />
                ) : null}
                <AvatarFallback className="bg-indigo-500 text-xs font-semibold text-white">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
            </Link>
          </header>

          <main className="flex-1 px-4 py-6 md:px-6 md:pt-10 md:pb-8">{children}</main>
        </div>

        {/* Light / Dark toggle */}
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
