"use client"

import { useEffect, useState, type FormEvent, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  CalendarDays,
  Check,
  Mail,
  Pencil,
  ShieldCheck,
  User,
} from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { normalizeRole } from "@/lib/dashboard"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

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

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode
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

function ProfileSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 sm:flex-row">
          <Skeleton className="size-16 rounded-full" />
          <div className="flex-1 space-y-2 text-center sm:text-left">
            <Skeleton className="h-6 w-40 rounded-full" />
            <Skeleton className="h-4 w-56 rounded-full" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40 rounded-full" />
          <Skeleton className="h-4 w-64 rounded-full" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-9 w-32 rounded-full" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-36 rounded-full" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-full rounded-lg" />
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export default function DashboardProfilePage() {
  const router = useRouter()
  const { data: session, isPending, refetch } = authClient.useSession()
  const user = session?.user

  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Signed-out visitors are sent to the sign-in page.
  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/signin")
    }
  }, [isPending, session, router])

  if (isPending || !user) {
    return <ProfileSkeleton />
  }

  const role = normalizeRole(user.role)
  const roleLabel = capitalize(role)
  const isAdmin = role === "admin"
  const isPremium = user.premium === true
  const premiumLabel = `Premium ${roleLabel}`

  const startEditing = () => {
    setName(user.name)
    setError(null)
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setIsEditing(false)
    setError(null)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()

    const trimmed = name.trim()

    if (trimmed.length < 2) {
      setError("Name must be at least 2 characters.")
      return
    }

    if (trimmed === user.name) {
      cancelEditing()
      return
    }

    setSaving(true)
    setError(null)

    const { error: updateError } = await authClient.updateUser({
      name: trimmed,
    })

    setSaving(false)

    if (updateError) {
      setError(
        updateError.message ?? "Could not update your name. Please try again."
      )
      return
    }

    setIsEditing(false)
    await refetch()
    toast.success("Name updated", {
      description: "Your profile name has been saved.",
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <h2 className="text-2xl font-bold text-foreground">Update Profile</h2>

      {/* Profile header */}
      <Card>
        <CardContent className="flex flex-col items-center gap-4 sm:flex-row">
          <Avatar className="size-16">
            {user.image ? (
              <AvatarImage src={user.image} alt={user.name} />
            ) : null}
            <AvatarFallback className="text-xl">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="truncate text-2xl font-bold text-foreground">
                {user.name}
              </h1>
              <Badge variant="secondary">{roleLabel}</Badge>
              {!isAdmin && isPremium && (
                <Badge className="bg-amber-400 text-black hover:bg-amber-500">
                  {premiumLabel}
                </Badge>
              )}
            </div>
            <p className="truncate text-sm text-muted-foreground">
              {user.email}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Edit name */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div className="space-y-1.5">
            <CardTitle className="text-lg">Profile information</CardTitle>
            <CardDescription>
              Update how your name appears across MentorLagbe.
            </CardDescription>
          </div>
          {!isEditing && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={startEditing}
              className="shrink-0 rounded-full"
            >
              <Pencil className="size-3.5" />
              Edit name
            </Button>
          )}
        </CardHeader>

        <CardContent>
          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-foreground">
                  Full name
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="h-11 rounded-lg bg-card px-4"
                  minLength={2}
                  maxLength={50}
                  required
                  autoFocus
                  disabled={saving}
                />
                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400"
                  >
                    {error}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="submit"
                  disabled={saving}
                  className="h-11 rounded-full bg-amber-400 font-semibold text-black hover:bg-amber-500 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save changes"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="h-11 rounded-full px-6"
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="text-lg font-medium text-foreground">
                {user.name}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Account details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Account details</CardTitle>
          <CardDescription>
            Your account information as registered with MentorLagbe.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <InfoRow
            icon={<Mail className="size-4" />}
            label="Email"
            value={user.email}
          />
          <Separator />
          <InfoRow
            icon={<User className="size-4" />}
            label="Role"
            value={roleLabel}
          />
          {!isAdmin && (
            <>
              <Separator />
              <InfoRow
                icon={<ShieldCheck className="size-4" />}
                label="Plan"
                value={isPremium ? premiumLabel : "Free plan"}
              />
            </>
          )}
          <Separator />
          <InfoRow
            icon={<Check className="size-4" />}
            label="Email verified"
            value={user.emailVerified ? "Verified" : "Not verified"}
          />
          <Separator />
          <InfoRow
            icon={<CalendarDays className="size-4" />}
            label="Member since"
            value={formatDate(user.createdAt)}
          />
        </CardContent>
      </Card>
    </div>
  )
}
