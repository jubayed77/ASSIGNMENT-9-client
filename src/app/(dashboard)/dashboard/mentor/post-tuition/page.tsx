"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Crown, Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { authClient } from "@/lib/auth-client"
import {
  FREE_TUTOR_TUITION_LIMIT,
  canPostTuition,
  isPremium,
} from "@/lib/planLimits"
import { UpgradePlanModal } from "@/components/UpgradePlanModal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

// ─── Dropdown options ──────────────────────────────────────
const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "English", "Programming"]
const CLASS_LEVELS = ["Class 6-8", "SSC", "HSC", "Admission", "University"]
const MODES = ["Online", "Offline"]
const TUITION_TYPES = ["Group batch", "1-on-1"]
const CLASS_DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"]

// ─── Helper components ─────────────────────────────────────
function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p className="text-xs font-medium text-red-500 dark:text-red-400">
      {message}
    </p>
  )
}

function ChoicePill({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex h-10 items-center justify-center rounded-lg border text-sm font-medium transition-colors",
        active
          ? "border-indigo-400 bg-indigo-400 text-white shadow-sm hover:bg-indigo-500"
          : "border-input bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {children}
    </button>
  )
}

// ─── Page ──────────────────────────────────────────────────
export default function PostTuitionPage() {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [myTuitionCount, setMyTuitionCount] = useState(0)
  const [countLoading, setCountLoading] = useState(true)
  const [upgradeOpen, setUpgradeOpen] = useState(false)

  const user = session?.user
  const premium = isPremium(user)
  const limitReached = !canPostTuition(user, myTuitionCount)

  // Load how many tuitions this tutor already posted (used for free-plan limit)
  useEffect(() => {
    async function loadCount() {
      if (!user) return
      try {
        const res = await fetch(`${API_BASE}/mentor-tuition-post`, { cache: "no-store" })
        const data = await res.json()
        const list = Array.isArray(data) ? data : []
        const mine = list.filter((t: any) => {
          const sameId = user.id && t?.mentorId && String(t.mentorId) === String(user.id)
          const sameEmail =
            user.email &&
            t?.mentorEmail &&
            String(t.mentorEmail).toLowerCase() === String(user.email).toLowerCase()
          return sameId || sameEmail
        })
        setMyTuitionCount(mine.length)
      } catch {
        // If count fails, keep 0 (backend will still enforce)
        setMyTuitionCount(0)
      } finally {
        setCountLoading(false)
      }
    }

    loadCount()
  }, [user?.id, user?.email])

  const [form, setForm] = useState({
    title: "",
    subject: "",
    classLevel: "",
    mode: "Online",
    tuitionType: "Group batch",
    location: "",
    maxStudents: "",
    monthlyFee: "",
    daysPerWeek: "",
    classDays: [] as string[],
    startTime: "",
    endTime: "",
    description: "",
    bannerImage: "",
  })

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  function handleSelectChange(name: string, value: string | null) {
    if (value === null) return
    setForm({ ...form, [name]: value })
  }

  function toggleDay(day: string) {
    const next = form.classDays.includes(day)
      ? form.classDays.filter((d) => d !== day)
      : [...form.classDays, day]

    // classDays থেকে daysPerWeek অটো সেট করি
    setForm({ ...form, classDays: next, daysPerWeek: String(next.length) })
  }

  // Simple validation
  function validate() {
    const e: Record<string, string> = {}

    if (form.title.trim().length < 5)
      e.title = "Title must be at least 5 characters."
    if (!form.subject) e.subject = "Please select a subject."
    if (!form.classLevel) e.classLevel = "Please select a class level."
    if (form.mode === "Offline" && !form.location.trim())
      e.location = "Location is required for offline tuition."
    if (form.tuitionType === "Group batch" && Number(form.maxStudents) < 1)
      e.maxStudents = "Max students is required for group batch."
    if (Number(form.monthlyFee) < 500)
      e.monthlyFee = "Monthly fee must be at least 500."
    if (form.classDays.length === 0)
      e.classDays = "Select at least one class day."
    if (Number(form.daysPerWeek) < 1 || Number(form.daysPerWeek) > 7)
      e.daysPerWeek = "Days per week must be between 1 and 7."
    if (!form.startTime) e.startTime = "Class start time is required."
    if (!form.endTime) e.endTime = "Class end time is required."
    if (form.description.trim().length < 20)
      e.description = "Description must be at least 20 characters."
    if (!form.bannerImage) e.bannerImage = "Enter a valid image URL."

    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return

    // Frontend plan limit check (backend must enforce too)
    if (!canPostTuition(user, myTuitionCount)) {
      toast.error(
        `Free plan limit reached (${myTuitionCount}/${FREE_TUTOR_TUITION_LIMIT}). Upgrade to Premium to post unlimited tuitions.`
      )
      return
    }

    setIsSubmitting(true)

    try {
      const payload = {
        ...form,
        mentorId: session?.user?.id ?? "",
        mentorName: session?.user?.name ?? "",
        mentorEmail: (session?.user?.email ?? "").toLowerCase(),
        location: form.mode === "Offline" ? form.location : "",
        maxStudents: form.maxStudents ? Number(form.maxStudents) : null,
        monthlyFee: Number(form.monthlyFee),
        daysPerWeek: Number(form.daysPerWeek),
        approvalStatus: "pending",
        isActive: true,
        createdAt: new Date().toISOString(),
      }

      const res = await fetch(`${API_BASE}/mentor-tuition-post`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (res.status === 403) {
        // Backend enforced the free-plan limit → open the upgrade popup.
        setUpgradeOpen(true)
        toast.error(
          `Free plan limit reached (${myTuitionCount}/${FREE_TUTOR_TUITION_LIMIT}).`,
          { description: "Upgrade to Premium to post unlimited tuitions." }
        )
        return
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.message || "Failed to post tuition")
      }

      toast.success("Tuition posted", {
        description: "Your tuition listing has been submitted for review.",
      })
      router.push("/dashboard/my-tuitions")
    } catch (error: any) {
      toast.error("Failed to post tuition", {
        description: error?.message || "Something went wrong. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">
          Post a Tuition
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Usage</span>
          <Badge
            className={cn(
              "h-6 rounded-full px-3 text-xs font-semibold",
              countLoading
                ? "bg-muted text-muted-foreground"
                : premium
                  ? "bg-emerald-100 text-emerald-700"
                  : limitReached
                    ? "bg-red-100 text-red-700"
                    : "bg-indigo-100 text-indigo-700"
            )}
          >
            {countLoading
              ? "..."
              : premium
                ? "Unlimited"
                : `${myTuitionCount} / ${FREE_TUTOR_TUITION_LIMIT} used`}
          </Badge>
        </div>
      </div>

      {limitReached && !countLoading && (
        <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Free plan limit reached ({myTuitionCount}/{FREE_TUTOR_TUITION_LIMIT}).
          </p>
          <Button
            type="button"
            onClick={() => setUpgradeOpen(true)}
            className="h-9 shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-4 font-semibold text-white shadow-md shadow-orange-500/25 hover:from-amber-500 hover:to-orange-600"
          >
            <Crown data-icon="inline-start" />
            Upgrade to Premium
          </Button>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-4 rounded-xl border border-border/60 bg-card p-4 shadow-sm sm:p-5">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title">Tuition title</Label>
            <Input
              id="title"
              name="title"
              className="h-10"
              placeholder="e.g. HSC Higher Math Batch"
              value={form.title}
              onChange={handleChange}
            />
            <FieldError message={errors.title} />
          </div>

          {/* Subject + Class level */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Select
                value={form.subject}
                onValueChange={(v) => handleSelectChange("subject", v)}
              >
                <SelectTrigger className="h-10 w-full">
                  <SelectValue placeholder="Select subject *" />
                </SelectTrigger>
                <SelectContent>
                  {SUBJECTS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.subject} />
            </div>

            <div className="space-y-1.5">
              <Label>Class level</Label>
              <Select
                value={form.classLevel}
                onValueChange={(v) => handleSelectChange("classLevel", v)}
              >
                <SelectTrigger className="h-10 w-full">
                  <SelectValue placeholder="Select class level *" />
                </SelectTrigger>
                <SelectContent>
                  {CLASS_LEVELS.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.classLevel} />
            </div>
          </div>

          {/* Mode + Tuition type */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Mode</Label>
              <div className="grid grid-cols-2 gap-2">
                {MODES.map((option) => (
                  <ChoicePill
                    key={option}
                    active={form.mode === option}
                    onClick={() => handleSelectChange("mode", option)}
                  >
                    {option}
                  </ChoicePill>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Tuition type</Label>
              <div className="grid grid-cols-2 gap-2">
                {TUITION_TYPES.map((option) => (
                  <ChoicePill
                    key={option}
                    active={form.tuitionType === option}
                    onClick={() => handleSelectChange("tuitionType", option)}
                  >
                    {option}
                  </ChoicePill>
                ))}
              </div>
            </div>
          </div>

          {/* Location + Max students */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {form.mode === "Offline" && (
              <div className="space-y-1.5">
                <Label htmlFor="location">Location (for Offline)</Label>
                <Input
                  id="location"
                  name="location"
                  className="h-10"
                  placeholder="e.g. Dhanmondi, Dhaka"
                  value={form.location}
                  onChange={handleChange}
                />
                <FieldError message={errors.location} />
              </div>
            )}

            {form.tuitionType === "Group batch" && (
              <div className="space-y-1.5">
                <Label htmlFor="maxStudents">Max students in group</Label>
                <Input
                  id="maxStudents"
                  name="maxStudents"
                  inputMode="numeric"
                  className="h-10"
                  placeholder="e.g. 8"
                  value={form.maxStudents}
                  onChange={handleChange}
                />
                <FieldError message={errors.maxStudents} />
              </div>
            )}
          </div>

          {/* Monthly fee + Days per week */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="monthlyFee">Monthly fee (৳ / month)</Label>
              <Input
                id="monthlyFee"
                name="monthlyFee"
                inputMode="numeric"
                className="h-10"
                placeholder="3,500"
                value={form.monthlyFee}
                onChange={handleChange}
              />
              <FieldError message={errors.monthlyFee} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="daysPerWeek">Days per week</Label>
              <Input
                id="daysPerWeek"
                name="daysPerWeek"
                inputMode="numeric"
                className="h-10"
                placeholder="e.g. 3"
                value={form.daysPerWeek}
                onChange={handleChange}
              />
              <FieldError message={errors.daysPerWeek} />
            </div>
          </div>

          {/* Class days */}
          <div className="space-y-1.5">
            <Label>Class schedule - days</Label>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {CLASS_DAYS.map((day) => {
                const active = form.classDays.includes(day)
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleDay(day)}
                    className={cn(
                      "flex h-9 items-center justify-center rounded-lg border text-xs font-medium transition-colors sm:text-sm",
                      active
                        ? "border-indigo-400 bg-indigo-400 text-white shadow-sm hover:bg-indigo-500"
                        : "border-input bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {day}
                  </button>
                )
              })}
            </div>
            <FieldError message={errors.classDays} />
          </div>

          {/* Start + End time */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="startTime">Class start time</Label>
              <Input
                id="startTime"
                name="startTime"
                className="h-10"
                placeholder="6:00 PM"
                value={form.startTime}
                onChange={handleChange}
              />
              <FieldError message={errors.startTime} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="endTime">Class end time</Label>
              <Input
                id="endTime"
                name="endTime"
                className="h-10"
                placeholder="7:00 PM"
                value={form.endTime}
                onChange={handleChange}
              />
              <FieldError message={errors.endTime} />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              className="min-h-24"
              placeholder="Describe the syllabus, teaching style and who this batch is for..."
              value={form.description}
              onChange={handleChange}
            />
            <FieldError message={errors.description} />
          </div>

          {/* Banner image URL */}
          <div className="space-y-1.5">
            <Label htmlFor="bannerImage">Banner image URL</Label>
            <Input
              id="bannerImage"
              name="bannerImage"
              className="h-10"
              placeholder="https://example.com/banner.jpg"
              value={form.bannerImage}
              onChange={handleChange}
            />
            <FieldError message={errors.bannerImage} />
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-[1fr_1.25fr]">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/dashboard/my-tuitions")}
              className="h-10 rounded-full border-blue-500/60 bg-transparent text-blue-500 hover:bg-blue-500/10 hover:text-blue-400"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || limitReached || countLoading}
              title={
                limitReached
                  ? `Free plan limit reached (${myTuitionCount}/${FREE_TUTOR_TUITION_LIMIT})`
                  : undefined
              }
              className="h-10 rounded-full bg-amber-400 font-semibold text-amber-950 hover:bg-amber-500 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Posting...
                </>
              ) : (
                "Post Tuition"
              )}
            </Button>
            {limitReached && !countLoading ? (
              <p className="text-xs font-medium text-red-600 sm:col-span-2">
                Free plan limit reached ({myTuitionCount}/{FREE_TUTOR_TUITION_LIMIT}).
                Upgrade to Premium to post unlimited tuitions.
              </p>
            ) : null}
          </div>
        </div>
      </form>

      {/* Quick-upgrade popup — shown when the free post limit is hit */}
      <UpgradePlanModal
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        role="tutor"
        currentPlan={premium ? "pro" : "free"}
        limit={FREE_TUTOR_TUITION_LIMIT}
        usedCount={myTuitionCount}
      />
    </div>
  )
}