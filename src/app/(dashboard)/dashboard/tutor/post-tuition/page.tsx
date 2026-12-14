"use client"

import { useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { AlertCircle, Image as ImageIcon, Link2, Loader2 } from "lucide-react"

import {
  CLASS_DAYS,
  CLASS_LEVELS,
  MODES,
  SUBJECTS,
  TUITION_TYPES,
  postTuitionSchema,
} from "./schema"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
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

type PostTuitionInput = z.input<typeof postTuitionSchema>

const FREE_TUITION_LIMIT = 2

/** Mock count of tuitions already posted by this tutor. */
const currentTuitionCount = 1

/** Mock API call. Replace with `axios.post("/api/tutor/tuitions", payload)` in production. */
const mockCreateTuition = (payload: Record<string, unknown>) =>
  new Promise<void>((resolve) => {
    void payload
    setTimeout(() => resolve(), 1000)
  })

function isValidUrl(value: string) {
  try {
    new URL(value)
    return true
  } catch {
    return false
  }
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p className="text-xs font-medium text-red-500 dark:text-red-400">
      {message}
    </p>
  )
}

/** Pill-shaped single-choice button used for Mode / Tuition type. */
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

export default function PostTuitionPage() {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const user = session?.user

  const tutorName = user?.name ?? "Rahim Tutor"
  const tutorEmail = user?.email ?? "rahim@example.com"
  const plan: "free" | "pro" = user?.premium === true ? "pro" : "free"
  const isAtFreeLimit =
    plan === "free" && currentTuitionCount >= FREE_TUITION_LIMIT

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const form = useForm<PostTuitionInput>({
    resolver: zodResolver(postTuitionSchema),
    defaultValues: {
      title: "",
      subject: "",
      classLevel: "",
      mode: "Online",
      tuitionType: "Group batch",
      location: "",
      maxStudents: "",
      monthlyFee: "",
      daysPerWeek: "",
      classDays: [],
      startTime: "",
      endTime: "",
      description: "",
      bannerImage: "",
    },
  })

  const mode = useWatch({ control: form.control, name: "mode" })
  const tuitionType = useWatch({ control: form.control, name: "tuitionType" })
  const classDays =
    useWatch({ control: form.control, name: "classDays" }) ?? []

  const bannerField = form.register("bannerImage")

  const toggleDay = (day: string) => {
    const next = classDays.includes(day)
      ? classDays.filter((value) => value !== day)
      : [...classDays, day]
    form.setValue("classDays", next, { shouldValidate: true })
  }

  const onSubmit = async (input: PostTuitionInput) => {
    if (isAtFreeLimit) {
      toast.error("Free plan limit reached", {
        description: "Upgrade to Pro to post more tuitions.",
      })
      return
    }

    setIsSubmitting(true)

    try {
      // Zod coerces numeric fields here.
      const values = postTuitionSchema.parse(input)

      const payload = {
        ...values,
        tutorName,
        tutorEmail,
        approvalStatus: "pending" as const,
        isActive: true,
        createdAt: new Date().toISOString(),
      }

      // Mock API call (1 second). Wire axios here in production.
      await mockCreateTuition(payload)

      toast.success("Tuition posted", {
        description: "Your tuition listing has been submitted for review.",
      })
      router.push("/dashboard/my-tuitions")
    } catch {
      toast.error("Failed to post tuition", {
        description: "Something went wrong. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      {/* Header + plan usage */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">
          Post a Tuition
        </h2>

        {plan === "free" ? (
          <span className="shrink-0 rounded-full border border-border/60 bg-muted/50 px-3 py-1 text-xs font-medium text-primary">
            {currentTuitionCount} / {FREE_TUITION_LIMIT} used
          </span>
        ) : (
          <span className="shrink-0 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-600 dark:text-amber-300">
            Pro plan
          </span>
        )}
      </div>

      {/* Free plan limit reached error */}
      {isAtFreeLimit && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400"
        >
          <AlertCircle className="size-4 shrink-0" />
          You have reached the limit of {FREE_TUITION_LIMIT} free tuitions.
          Please upgrade to Pro.
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <div className="space-y-4 rounded-xl border border-border/60 bg-card p-4 shadow-sm sm:p-5">
          {/* Tuition title */}
          <div className="space-y-1.5">
            <Label htmlFor="title">Tuition title</Label>
            <Input
              id="title"
              className="h-10"
              placeholder="e.g. HSC Higher Math Batch"
              {...form.register("title")}
            />
            <FieldError message={form.formState.errors.title?.message} />
          </div>

          {/* Subject + Class level */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Select
                onValueChange={(value: string | null) =>
                  form.setValue("subject", value ?? "", {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="h-10 w-full">
                  <SelectValue placeholder="Select subject *" />
                </SelectTrigger>
                <SelectContent>
                  {SUBJECTS.map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={form.formState.errors.subject?.message} />
            </div>

            <div className="space-y-1.5">
              <Label>Class level</Label>
              <Select
                onValueChange={(value: string | null) =>
                  form.setValue("classLevel", value ?? "", {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="h-10 w-full">
                  <SelectValue placeholder="Select class level *" />
                </SelectTrigger>
                <SelectContent>
                  {CLASS_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={form.formState.errors.classLevel?.message} />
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
                    active={mode === option}
                    onClick={() =>
                      form.setValue("mode", option, { shouldValidate: true })
                    }
                  >
                    {option}
                  </ChoicePill>
                ))}
              </div>
              <FieldError message={form.formState.errors.mode?.message} />
            </div>

            <div className="space-y-1.5">
              <Label>Tuition type</Label>
              <div className="grid grid-cols-2 gap-2">
                {TUITION_TYPES.map((option) => (
                  <ChoicePill
                    key={option}
                    active={tuitionType === option}
                    onClick={() =>
                      form.setValue("tuitionType", option, {
                        shouldValidate: true,
                      })
                    }
                  >
                    {option}
                  </ChoicePill>
                ))}
              </div>
              <FieldError message={form.formState.errors.tuitionType?.message} />
            </div>
          </div>

          {/* Location + Max students */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="location">Location (for Offline)</Label>
              <Input
                id="location"
                className="h-10"
                placeholder="e.g. Dhanmondi, Dhaka"
                {...form.register("location")}
              />
              <FieldError message={form.formState.errors.location?.message} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="maxStudents">Max students in group</Label>
              <Input
                id="maxStudents"
                inputMode="numeric"
                className="h-10"
                placeholder="e.g. 8"
                {...form.register("maxStudents")}
              />
              <FieldError
                message={form.formState.errors.maxStudents?.message}
              />
            </div>
          </div>

          {/* Monthly fee + Days per week */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="monthlyFee">Monthly fee (৳ / month)</Label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
                  ৳
                </span>
                <Input
                  id="monthlyFee"
                  inputMode="numeric"
                  className="h-10 pl-7"
                  placeholder="3,500"
                  {...form.register("monthlyFee", {
                    setValueAs: (value) =>
                      typeof value === "string"
                        ? value.replace(/,/g, "")
                        : value,
                  })}
                />
              </div>
              <FieldError message={form.formState.errors.monthlyFee?.message} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="daysPerWeek">Days per week</Label>
              <Input
                id="daysPerWeek"
                inputMode="numeric"
                className="h-10"
                placeholder="e.g. 3"
                {...form.register("daysPerWeek")}
              />
              <FieldError
                message={form.formState.errors.daysPerWeek?.message}
              />
            </div>
          </div>

          {/* Class schedule - days */}
          <div className="space-y-1.5">
            <Label>Class schedule - days</Label>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {CLASS_DAYS.map((day) => {
                const active = classDays.includes(day)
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
            <FieldError message={form.formState.errors.classDays?.message} />
          </div>

          {/* Class start + end time */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="startTime">Class start time</Label>
              <Input
                id="startTime"
                className="h-10"
                placeholder="6:00 PM"
                {...form.register("startTime")}
              />
              <FieldError message={form.formState.errors.startTime?.message} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="endTime">Class end time</Label>
              <Input
                id="endTime"
                className="h-10"
                placeholder="7:00 PM"
                {...form.register("endTime")}
              />
              <FieldError message={form.formState.errors.endTime?.message} />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              className="min-h-24"
              placeholder="Describe the syllabus, teaching style and who this batch is for..."
              {...form.register("description")}
            />
            <FieldError message={form.formState.errors.description?.message} />
          </div>

          {/* Banner image URL */}
          <div className="space-y-1.5">
            <Label htmlFor="bannerImage">Banner image URL</Label>
            <div className="relative">
              <Link2 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="bannerImage"
                className="h-10 pl-9"
                placeholder="https://example.com/banner.jpg"
                {...bannerField}
                onChange={(event) => {
                  bannerField.onChange(event)
                  const value = event.target.value
                  setPreviewUrl(isValidUrl(value) ? value : null)
                }}
              />
            </div>
            <FieldError message={form.formState.errors.bannerImage?.message} />

            {previewUrl && (
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-border/60 bg-muted/40 p-2">
                <ImageIcon className="size-4 shrink-0 text-muted-foreground" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Banner preview"
                  className="h-16 w-24 rounded-md border border-border object-cover"
                />
                <span className="max-w-60 truncate text-xs text-muted-foreground">
                  {previewUrl}
                </span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-[1fr_1.25fr]">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/dashboard/my-tuitions")}
              className="h-10 rounded-full border-blue-500/60 bg-transparent text-blue-500 hover:bg-blue-500/10 hover:text-blue-400 dark:border-blue-400/50 dark:bg-transparent dark:text-blue-400 dark:hover:bg-blue-400/10"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isAtFreeLimit}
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
          </div>
        </div>
      </form>
    </div>
  )
}
