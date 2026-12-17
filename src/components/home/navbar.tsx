"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import * as React from "react"
import { useState } from "react"
import { CalendarDays, Check, LogOut, Menu, Moon, ShieldCheck, Sun, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { authClient } from "@/lib/auth-client"
import { clearTokenCache } from "@/lib/action"
import { BANNER_CONFIG } from "@/lib/banners"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { PlanBadge } from "@/components/PlanBadge"
import { isPremium } from "@/lib/planLimits"
import { useTheme } from "@/components/layout/theme-provider"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/browse-tuitions", label: "Browse Tuitions" },
  { href: "/#most-popular", label: "Most Popular" },
  { href: "/#new-arrivals", label: "New Arrivals" },
  { href: "/pricing", label: "Pricing" },
]

const authLinks = [
  {
    href: "/signin",
    label: "Sign In",
    variant: "outline" as const,
    className:
      "rounded-full border-blue-500 text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-950",
  },
  {
    href: "/signup",
    label: "Sign Up",
    variant: "default" as const,
    className:
      "rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:from-amber-500 hover:to-orange-600",
  },
]

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  )
}

function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

type NavbarUser = {
  name: string
  email: string
  image?: string | null
  role?: string | null
  plan?: "free" | "pro" | string | null
  premium?: boolean | null
  emailVerified?: boolean | Date | null
  createdAt?: string | Date
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  )
}

const ProfileTriggerButton = React.forwardRef<
  HTMLButtonElement,
  { user: NavbarUser; className?: string; onClick?: () => void }
>(({ user, className, onClick }, ref) => (
  <button
    ref={ref}
    type="button"
    onClick={onClick}
    aria-label={`Profile of ${user.name}`}
    className={cn(
      "flex items-center gap-2 rounded-full py-1 pr-3 pl-1 transition-colors hover:bg-muted",
      className
    )}
  >
    <Avatar size="sm">
      {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
      <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
    </Avatar>
    <span className="max-w-28 truncate text-sm font-medium text-foreground">
      {user.name}
    </span>
  </button>
))
ProfileTriggerButton.displayName = "ProfileTriggerButton"

function UserChipSkeleton() {
  return (
    <div className="flex items-center gap-2" aria-hidden>
      <Skeleton className="size-6 rounded-full" />
      <Skeleton className="h-4 w-24 rounded-full" />
    </div>
  )
}

function ProfileInfoDialog({
  user,
  onTriggerClick,
}: {
  user: NavbarUser
  onTriggerClick?: () => void
}) {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    await authClient.signOut()
    clearTokenCache()
    setOpen(false)
    onTriggerClick?.()
    router.push("/signin")
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <ProfileTriggerButton
        user={user}
        onClick={() => {
          setOpen(true)
          onTriggerClick?.()
        }}
      />
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-xl sm:max-w-lg sm:top-[4.5rem] sm:right-4 sm:left-auto sm:translate-x-0 sm:translate-y-0">
        <DialogHeader>
          <DialogTitle>Profile</DialogTitle>
          <DialogDescription>
            Your account information at a glance.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex shrink-0 items-center">
              <Avatar className="size-16 sm:size-20">
                {user.image ? (
                  <AvatarImage src={user.image} alt={user.name} />
                ) : null}
                <AvatarFallback className="text-xl">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-foreground leading-tight">
                {user.name}
              </h2>
              {user.role?.toLowerCase() !== "admin" && (
                <div className="mt-1">
                  <PlanBadge user={user} />
                </div>
              )}
              <p className="truncate text-sm text-muted-foreground mt-1">
                {user.email}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <Badge variant="secondary">
                  {capitalize(user.role ?? "student")}
                </Badge>
              </div>
            </div>
          </div>
          <Separator />
          <div className="space-y-3">
            <InfoRow
              icon={<ShieldCheck className="size-4" />}
              label="Role"
              value={capitalize(user.role ?? "student")}
            />
            {user.role?.toLowerCase() !== "admin" && (
              <InfoRow
                icon={<Check className="size-4" />}
                label="Plan"
                value={isPremium(user) ? "Premium (Unlimited)" : "Free"}
              />
            )}
            <InfoRow
              icon={<CalendarDays className="size-4" />}
              label="Member since"
              value={formatDate(user.createdAt ?? new Date())}
            />
          </div>
        </div>
        <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          <Button
            type="button"
            variant="outline"
            className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 size-4" />
            Logout
          </Button>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function Navbar() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeHash, setActiveHash] = useState("")
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user
  const { resolvedTheme, setTheme } = useTheme()

  React.useEffect(() => {
    const updateHash = () => setActiveHash(window.location.hash || "")
    updateHash()
    window.addEventListener("hashchange", updateHash)
    return () => window.removeEventListener("hashchange", updateHash)
  }, [])

  const isLinkActive = (href: string) => {
    const isHashLink = href.includes("#")
    if (isHashLink) {
      const linkHash = `#${href.split("#")[1]}`
      return pathname === "/" && activeHash === linkHash
    }
    if (href === "/") return pathname === "/" && !activeHash
    return pathname === href
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <Image
            src={BANNER_CONFIG.navbarLogo}
            alt="MentorLagbe logo"
            width={120}
            height={120}
            priority
            className="h-10 w-auto rounded-lg object-contain sm:h-12"
          />
        </Link>

        <nav className="hidden lg:flex items-center gap-5">
          {navLinks.map((link) => {
            const active = isLinkActive(link.href)
            const linkHash = link.href.includes("#") ? `#${link.href.split("#")[1]}` : ""
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setActiveHash(linkHash)}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-foreground",
                  active ? "text-blue-600" : "text-muted-foreground"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Toggle theme"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Sun className="hidden size-5 dark:block" />
            <Moon className="size-5 dark:hidden" />
          </button>

          <div className="hidden lg:flex items-center gap-3">
            {isPending ? (
              <UserChipSkeleton />
            ) : user ? (
              <>
                <Link
                  href="/dashboard"
                  className={cn(
                    "inline-flex h-9 items-center justify-center rounded-full border border-border bg-background px-4 text-sm font-medium hover:bg-muted"
                  )}
                >
                  Dashboard
                </Link>
                <ProfileInfoDialog user={user as NavbarUser} />
              </>
            ) : (
              authLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex h-9 items-center justify-center px-4 text-sm font-medium",
                    link.className
                  )}
                >
                  {link.label}
                </Link>
              ))
            )}
          </div>

          <button
            className="inline-flex size-11 items-center justify-center rounded-md lg:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-border/40 bg-background lg:hidden">
          <nav className="flex flex-col gap-1 p-4">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href)
              const linkHash = link.href.includes("#") ? `#${link.href.split("#")[1]}` : ""
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                    active ? "text-blue-600" : "text-muted-foreground"
                  )}
                  onClick={() => {
                    setActiveHash(linkHash)
                    setMobileMenuOpen(false)
                  }}
                >
                  {link.label}
                </Link>
              )
            })}

            <div className="flex flex-col gap-2 border-t border-border/40 pt-4">
              {isPending ? (
                <UserChipSkeleton />
              ) : user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border bg-background px-4 text-sm font-medium hover:bg-muted"
                  >
                    Dashboard
                  </Link>
                  <div className="min-h-11">
                    <ProfileInfoDialog
                      user={user as NavbarUser}
                      onTriggerClick={() => setMobileMenuOpen(false)}
                    />
                  </div>
                </>
              ) : (
                authLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "inline-flex min-h-11 w-full items-center justify-center px-4 text-sm font-medium",
                      link.className
                    )}
                  >
                    {link.label}
                  </Link>
                ))
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
