"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTheme } from "@/components/layout/theme-provider";
import { LogOut, Menu, SunMoon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  defaultDashboardPath,
  navForRole,
  normalizeRole,
  type NavItem,
  type Role,
} from "@/lib/dashboard";
import { cn } from "@/lib/utils";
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

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

type SidebarProps = {
  name: string;
  image?: string | null;
  role: Role;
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
  items,
  pathname,
  onNavigate,
  onSignOut,
}: SidebarProps) {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 px-1" onClick={onNavigate}>
        <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
          <span className="text-lg font-bold text-white">M</span>
        </div>
        <span className="text-xl font-bold text-foreground">MentorLagbe</span>
      </Link>

      {/* Signed-in user */}
      <div className="flex items-center gap-3 rounded-xl bg-accent/60 p-3">
        <Avatar size="sm">
          {image ? <AvatarImage src={image} alt={name} /> : null}
          <AvatarFallback>{getInitials(name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {capitalize(role)}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="size-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <button
        type="button"
        onClick={onSignOut}
        className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-500 transition-colors hover:text-red-600"
      >
        <LogOut className="size-4 shrink-0" />
        Sign Out
      </button>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden w-64 shrink-0 flex-col gap-4 border-r border-border/60 bg-card p-4 md:flex">
        <Skeleton className="h-8 w-36 rounded-lg" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-full rounded-lg" />
          ))}
        </div>
      </div>
      <div className="flex-1 space-y-6 p-6">
        <Skeleton className="h-6 w-48 rounded-lg" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const pathname = usePathname();
  const router = useRouter();
  const { setTheme } = useTheme();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [menuOpen, setMenuOpen] = useState(false);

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
    if (!allowed) router.replace(defaultDashboardPath(role));
  }, [isPending, session, allowed, role, router]);

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/signin");
  };

  if (isPending || !user) return <DashboardSkeleton />;

  const title =
    active?.label === "Overview"
      ? `${capitalize(role)} Overview`
      : (active?.label ?? "Dashboard");

  return (
    <>
      <div className="flex min-h-screen bg-background">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border/60 bg-card md:block">
          <SidebarContent
            name={user.name}
            image={user.image}
            role={role}
            items={items}
            pathname={pathname}
            onSignOut={handleSignOut}
          />
        </aside>

        {/* Mobile sidebar */}
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="w-64!" showCloseButton={false}>
            <SheetHeader className="sr-only">
              <SheetTitle>Dashboard menu</SheetTitle>
            </SheetHeader>
            <SidebarContent
              name={user.name}
              image={user.image}
              role={role}
              items={items}
              pathname={pathname}
              onNavigate={() => setMenuOpen(false)}
              onSignOut={handleSignOut}
            />
          </SheetContent>
        </Sheet>

        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center border-b border-border/60 bg-background/80 px-4 backdrop-blur-lg">
            <button
              type="button"
              className="mr-2 text-foreground md:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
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
              <Avatar size="sm">
                {user.image ? (
                  <AvatarImage src={user.image} alt={user.name} />
                ) : null}
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
            </Link>
          </header>

          <main className="flex-1 px-4 py-6 md:px-8">{children}</main>
        </div>

        {/* Light / Dark toggle */}
        <button
          type="button"
          onClick={() => setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")}
          className="fixed right-4 bottom-4 z-40 flex items-center gap-1.5 rounded-full border border-border/60 bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-lg"
        >
          <SunMoon className="size-3.5" />
          Light / Dark
        </button>
      </div>
    </>
  );
}
