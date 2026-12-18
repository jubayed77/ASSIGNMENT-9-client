"use client";

import { useParams, useRouter } from "next/navigation";
import {
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";

import { addBookmark, createApplication, removeBookmark } from "@/lib/action";
import { authClient } from "@/lib/auth-client";
import { useBookmarks } from "@/lib/bookmark-store";
import {
  isTuitionSaved,
  readSavedTuitions,
  toggleSavedTuition,
} from "@/lib/saved-tuitions";
import {
  FREE_STUDENT_BOOKMARK_LIMIT,
  type PlanUser,
} from "@/lib/planLimits";
import { getTuitionImage } from "@/lib/tuitionImage";

import { RatingDrawer } from "@/components/rating-drawer";
import { Badge } from "@/components/ui/badge";

import { BannerImage } from "@/components/tuition-details/BannerImage";
import { Breadcrumb } from "@/components/tuition-details/Breadcrumb";
import { InfoCard } from "@/components/tuition-details/InfoCard";
import { LoadingState } from "@/components/tuition-details/LoadingState";
import { ErrorState } from "@/components/tuition-details/ErrorState";
import { NotFoundState } from "@/components/tuition-details/NotFoundState";
import { RatingsCard } from "@/components/tuition-details/RatingsCard";
import {
  ApplyCard,
  type ApplyForm,
} from "@/components/tuition-details/ApplyCard";
import { DisabledApplyCard } from "@/components/tuition-details/DisabledApplyCard";
import { useTuitionDetails } from "@/components/tuition-details/hooks/useTuitionDetails";
import { useTuitionRatings } from "@/components/tuition-details/hooks/useTuitionRatings";
import { useApplicationStatus } from "@/components/tuition-details/hooks/useApplicationStatus";

// Empty form for apply
const EMPTY_FORM: ApplyForm = {
  name: "",
  email: "",
  phone: "",
  preferredSchedule: "",
  learningNote: "",
};

// Simple helper to know when component is mounted on client
const emptySubscribe = () => () => {};

// Format fee nicely
function formatFee(fee?: number | null) {
  if (fee === null || fee === undefined || !Number.isFinite(Number(fee))) {
    return "Negotiable";
  }
  return `৳${Number(fee).toLocaleString("en-US")}`;
}

// Returns trimmed text, or null when empty/missing (so we can hide the field).
function cleanText(value?: string | null) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

// Format days per week (number) as text, or null when missing.
function formatDays(days?: number | null) {
  if (days === null || days === undefined || !Number.isFinite(Number(days))) {
    return null;
  }
  const n = Number(days);
  return n > 0 ? String(n) : null;
}

// Build a readable class time like "6:00 PM – 7:00 PM".
function formatClassTime(start?: string | null, end?: string | null) {
  const s = cleanText(start);
  const e = cleanText(end);
  if (s && e) return `${s} – ${e}`;
  return s || e; // show whichever exists
}

// Show max students only when it is a real number > 0.
function formatMaxStudents(value?: number | null) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return null;
  }
  const n = Number(value);
  return n > 0 ? String(n) : null;
}

export default function TuitionDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const tuitionId = typeof params?.id === "string" ? params.id : "";

  // 1. Auth session
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const sessionUser = session?.user;
  const planUser = sessionUser as unknown as PlanUser | undefined;

  // 2. Server-side bookmarks
  const bookmarks = useBookmarks(sessionUser?.email ?? null);

  // 3. Fetch tuition + ratings
  const { tuition, state, errorMessage, retry } = useTuitionDetails(tuitionId);
  const {
    ratingSummary,
    recentRatings,
    ratingsLoading,
    reload: reloadRatings,
  } = useTuitionRatings(tuitionId);

  // 4. Apply form state
  const [form, setForm] = useState<ApplyForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  // 5. Local save bump (to re-render after save/unsave)
  const [saveVersion, setSaveVersion] = useState(0);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  // 6. Derived role info
  const role = (planUser?.role ?? sessionUser?.role ?? "").toLowerCase();
  const isStudent = role === "student";

  // 7. Saved status (server or local fallback)
  const saved =
    mounted && tuitionId
      ? bookmarks.ids.includes(tuitionId) ||
        (saveVersion >= 0 && isTuitionSaved(tuitionId))
      : false;

  // 8. Saved count (server first, then local fallback)
  const savedCount =
    bookmarks.status === "ready"
      ? bookmarks.used
      : mounted && saveVersion >= 0
        ? readSavedTuitions().length
        : 0;

  // 9. Premium status
  const isPremiumUser =
    bookmarks.status === "ready"
      ? bookmarks.isPremium
      : planUser?.plan === "pro" ||
        (planUser as { premium?: boolean } | undefined)?.premium === true;

  // 10. Application status (existing apply for this tuition)
  const {
    existingApplicationStatus,
    checkingApplication,
    setExistingApplicationStatus,
  } = useApplicationStatus({
    tuitionId,
    enabled: !sessionPending && isStudent,
    studentEmail: sessionUser?.email ?? null,
    studentId: sessionUser?.id ?? null,
  });
  const alreadyApplied = Boolean(existingApplicationStatus);

  // 11. Free limit reached?
  const bookmarkLimitReached =
    mounted &&
    !saved &&
    isStudent &&
    !isPremiumUser &&
    savedCount >= (bookmarks.limit ?? FREE_STUDENT_BOOKMARK_LIMIT);

  // 12. Prefill apply form with user info
  const displayName = form.name || sessionUser?.name || "";
  const displayEmail = form.email || sessionUser?.email || "";

  // Handle input change
  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  // Submit application
  async function handleApply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!tuitionId) return;

    if (alreadyApplied) {
      toast.error("You have already applied for this tuition.");
      return;
    }

    const name = displayName.trim();
    const email = displayEmail.trim();
    const phone = form.phone.trim();

    if (!name || !email || !phone) {
      toast.error("Please fill in name, email, and phone.");
      return;
    }

    setSubmitting(true);

    try {
      await createApplication({
        tuitionId,
        tuitionTitle: tuition?.title ?? "",
        mentorId: tuition?.mentorId ?? "",
        mentorName: tuition?.mentorName ?? "",
        mentorEmail: tuition?.mentorEmail ?? "",
        studentId: sessionUser?.id ?? "",
        studentName: name,
        studentEmail: email,
        studentPhone: phone,
        preferredSchedule: form.preferredSchedule.trim(),
        learningNote: form.learningNote.trim(),
        status: "pending",
        createdAt: new Date().toISOString(),
      });

      setExistingApplicationStatus("pending");
      toast.success("Application submitted", {
        description: "The mentor will review your request soon.",
      });

      // Keep name + email filled in form
      setForm((current) => ({
        ...EMPTY_FORM,
        name: current.name,
        email: current.email,
      }));
    } catch {
      toast.error("Could not submit application", {
        description: "Please try again in a moment.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  // Redirect to pricing page when free limit is reached
  function goToPricingForSaveLimit() {
    const pricingRole =
      sessionUser?.role && sessionUser.role.toLowerCase() === "mentor"
        ? "mentor"
        : "student";

    toast.error("Free plan limit reached. Upgrade to save unlimited courses.");
    router.push(`/pricing?role=${pricingRole}&reason=bookmark_limit`);
  }

  // Save / unsave tuition
  async function handleToggleSave() {
    if (!tuitionId) return;

    // Not logged in → go to signin
    if (!sessionUser) {
      router.push(
        `/signin?callbackUrl=${encodeURIComponent(`/tuitions/${tuitionId}`)}`
      );
      return;
    }

    // Only students can save
    const userRole = (
      planUser?.role ??
      sessionUser?.role ??
      ""
    ).toLowerCase();
    if (userRole !== "student") {
      toast.error(
        "Only students can save tuitions. Please log in with a student account."
      );
      return;
    }

    const email = sessionUser.email ?? "";
    if (!email) {
      toast.error("Please sign in again.");
      return;
    }

    const alreadySaved = saved;

    // Local copy payload
    const payload = {
      id: tuitionId,
      title: tuition?.title?.trim() || "Untitled tuition",
      subject: tuition?.subject?.trim() || "",
      classLevel: tuition?.classLevel?.trim() || "",
      mode: tuition?.mode?.trim() || "",
      location: tuition?.location?.trim() || "",
      monthlyFee:
        tuition?.monthlyFee == null ? null : Number(tuition.monthlyFee),
      mentorName: tuition?.mentorName?.trim() || "MentorLagbe Mentor",
      bannerImage: getTuitionImage(tuition),
      savedAt: new Date().toISOString(),
    };

    try {
      if (alreadySaved) {
        // Remove bookmark
        await removeBookmark(email, tuitionId);
        toggleSavedTuition(payload);
        setSaveVersion((v) => v + 1);
        toast.success("Removed from saved");
        return;
      }

      // Add bookmark
      try {
        await addBookmark({ studentEmail: email, tuitionId });
        toggleSavedTuition(payload);
        setSaveVersion((v) => v + 1);
        toast.success("Tuition saved");
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Could not save tuition.";
        toast.error(message);

        // If limit reached → go to pricing
        const lower = message.toLowerCase();
        if (lower.includes("limit") || lower.includes("upgrade")) {
          goToPricingForSaveLimit();
        }
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not update saved tuitions";
      toast.error(message);
    }
  }

  // Display helpers
  const title = tuition?.title?.trim() || "Tuition details";
  const mentorDisplayName =
    tuition?.mentorName?.trim() || "MentorLagbe Mentor";

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-indigo-50/40 dark:bg-background">
      {/* Loading */}
      {state === "loading" && <LoadingState />}

      {/* Error */}
      {state === "error" && (
        <ErrorState message={errorMessage} onRetry={retry} />
      )}

      {/* Not found */}
      {state === "not-found" && <NotFoundState />}

      {/* Success */}
      {state === "success" && tuition && (
        <div className="mx-auto w-full max-w-6xl px-4 py-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* LEFT COLUMN: tuition details */}
            <div className="lg:col-span-2">
              <Breadcrumb title={title} />

              <div className="relative mt-4 h-64 overflow-hidden rounded-2xl shadow-sm md:h-72">
                <BannerImage
                  src={getTuitionImage(tuition)}
                  alt={title}
                  tuitionKey={tuitionId}
                />
              </div>

              {/* Tags */}
              <div className="mt-4 flex flex-wrap gap-2">
                {[tuition.subject, tuition.classLevel, tuition.mode]
                  .map((v) => v?.trim())
                  .filter((v): v is string => Boolean(v))
                  .map((v) => (
                    <Badge
                      key={v}
                      variant="outline"
                      className="rounded-full border-indigo-200 bg-indigo-50 dark:bg-accent/30 px-3 py-1 text-xs font-medium text-indigo-600"
                    >
                      {v}
                    </Badge>
                  ))}
              </div>

              <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-foreground sm:text-3xl">
                {title}
              </h1>

              {/* Info cards: only render fields that have real values (no empty/"—" cards). */}
              {(() => {
                const schedule = tuition.classDays?.filter(Boolean).join(", ") || null;

                const infoItems = [
                  { label: "Fee", value: formatFee(tuition.monthlyFee) },
                  { label: "Tuition Type", value: cleanText(tuition.tuitionType) },
                  { label: "Location", value: cleanText(tuition.location) },
                  { label: "Max Students", value: formatMaxStudents(tuition.maxStudents) },
                  { label: "Days/Week", value: formatDays(tuition.daysPerWeek) },
                  { label: "Schedule", value: schedule },
                  {
                    label: "Class Time",
                    value: formatClassTime(tuition.startTime, tuition.endTime),
                  },
                  { label: "Mode", value: cleanText(tuition.mode) },
                ].filter((item) => Boolean(item.value));

                return infoItems.length > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {infoItems.map((item) => (
                      <InfoCard key={item.label} label={item.label} value={item.value as string} />
                    ))}
                  </div>
                ) : null;
              })()}

              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {tuition.description?.trim() ||
                  "No description was provided for this tuition yet."}
              </p>

              {/* Mentor row */}
              <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-indigo-100 dark:border-border bg-white dark:bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-indigo-50 dark:bg-accent/300 text-sm font-semibold text-white">
                    {mentorDisplayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900 dark:text-foreground">
                      {mentorDisplayName}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-indigo-500">
                      <span>Mentor</span>
                      <span className="text-indigo-300">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        {ratingsLoading
                          ? "..."
                          : ratingSummary.count > 0
                            ? `${ratingSummary.avgRating.toFixed(1)} (${
                                ratingSummary.count
                              } rating${ratingSummary.count > 1 ? "s" : ""})`
                            : "No ratings yet"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge className="rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-500">
                    Verified
                  </Badge>
                  <RatingDrawer
                    tuitionId={tuitionId}
                    tuitionTitle={title}
                    reviewerName={sessionUser?.name ?? ""}
                    reviewerEmail={sessionUser?.email ?? ""}
                    reviewerId={sessionUser?.id ?? ""}
                    onSubmitted={async () => {
                      await reloadRatings();
                    }}
                  />
                </div>
              </div>

              <RatingsCard
                ratingSummary={ratingSummary}
                recentRatings={recentRatings}
              />
            </div>

            {/* RIGHT COLUMN: apply / save */}
            <div className="lg:col-span-1">
              {!sessionPending && isStudent ? (
                <ApplyCard
                  form={form}
                  displayName={displayName}
                  displayEmail={displayEmail}
                  onFormChange={handleChange}
                  onApply={handleApply}
                  submitting={submitting}
                  checkingApplication={checkingApplication}
                  alreadyApplied={alreadyApplied}
                  existingApplicationStatus={existingApplicationStatus}
                  saved={saved}
                  bookmarkLimitReached={bookmarkLimitReached}
                  onSaveToggle={() => {
                    if (bookmarkLimitReached) {
                      goToPricingForSaveLimit();
                    } else {
                      void handleToggleSave();
                    }
                  }}
                  savedCount={savedCount}
                  isPremiumUser={isPremiumUser}
                  planUser={planUser}
                />
              ) : (
                <DisabledApplyCard
                  planUserRole={role}
                  saved={saved}
                  bookmarkLimitReached={bookmarkLimitReached}
                  onSaveToggle={() => {
                    if (bookmarkLimitReached) {
                      goToPricingForSaveLimit();
                    } else {
                      void handleToggleSave();
                    }
                  }}
                />
              )}

              <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
                <p className="text-xs text-indigo-500">
                  Only students can apply. Mentor/Admin view.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}