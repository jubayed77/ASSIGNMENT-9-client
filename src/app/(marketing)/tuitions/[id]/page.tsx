"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { AlertCircle, Bookmark, ChevronRight, Crown, Loader2, RefreshCw, Star } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { isTuitionSaved, readSavedTuitions, toggleSavedTuition } from "@/lib/saved-tuitions";
import { cn } from "@/lib/utils";
import {
  canBookmark,
  FREE_STUDENT_BOOKMARK_LIMIT,
  getPlan,
  type PlanUser,
} from "@/lib/planLimits";
import { RatingDrawer } from "@/components/rating-drawer";
import { UpgradePlanModal } from "@/components/UpgradePlanModal";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const TUITIONS_API = `${API_BASE_URL}/mentor-tuition-post`;
const APPLY_API = `${API_BASE_URL}/tuition-apply`;

type Tuition = {
  _id?: string;
  id?: string;
  title?: string;
  subject?: string;
  classLevel?: string;
  mode?: string;
  tuitionType?: string;
  location?: string;
  maxStudents?: number | null;
  monthlyFee?: number | null;
  daysPerWeek?: number | null;
  classDays?: string[];
  startTime?: string;
  endTime?: string;
  description?: string;
  bannerImage?: string;
  mentorName?: string;
  mentorEmail?: string;
  mentorId?: string;
  approvalStatus?: string;
  isActive?: boolean;
  createdAt?: string;
};

type LoadState = "loading" | "success" | "error" | "not-found";

type ApplyForm = {
  name: string;
  email: string;
  phone: string;
  preferredSchedule: string;
  learningNote: string;
};

const EMPTY_FORM: ApplyForm = {
  name: "",
  email: "",
  phone: "",
  preferredSchedule: "",
  learningNote: "",
};

type RatingItem = {
  _id?: string;
  tuitionId?: string;
  rating?: number;
  comment?: string;
  reviewerName?: string;
  reviewerEmail?: string;
  createdAt?: string;
};

type RatingSummary = {
  avgRating: number;
  count: number;
};

const emptySubscribe = () => () => {};

function formatFee(fee: number | null | undefined) {
  if (fee === null || fee === undefined || !Number.isFinite(Number(fee))) {
    return "Negotiable";
  }
  return `৳${Number(fee).toLocaleString("en-US")}`;
}

function formatDaysPerWeek(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "—";
  }
  return String(Number(value));
}

function BannerImage({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="h-full w-full bg-gradient-to-r from-sky-100 via-slate-200 to-orange-100"
        aria-hidden="true"
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="(max-width: 1024px) 100vw, 66vw"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-indigo-100 bg-white p-3 shadow-sm">
      <p className="text-xs text-indigo-500">{label}</p>
      <p className="mt-1 text-base font-bold text-indigo-600 break-words sm:text-xl">{value}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <Skeleton className="h-4 w-56" />
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-64 w-full rounded-2xl md:h-72" />
          <div className="flex gap-2">
            <Skeleton className="h-7 w-20 rounded-full" />
            <Skeleton className="h-7 w-20 rounded-full" />
            <Skeleton className="h-7 w-20 rounded-full" />
          </div>
          <Skeleton className="h-10 w-3/4" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-20 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-[420px] w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export default function TuitionDetailsPage() {
  const params = useParams<{ id: string }>();
  const tuitionId = typeof params?.id === "string" ? params.id : "";

  const { data: session, isPending: sessionPending } = authClient.useSession();
  const sessionUser = session?.user;
  // Typed view of the user for the plan helpers (the better-auth base user
  // type does not declare `role` / `plan` / `premium`).
  const planUser = sessionUser as unknown as PlanUser | undefined;
  const currentPlan = getPlan(planUser);

  const [tuition, setTuition] = useState<Tuition | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [reloadToken, setReloadToken] = useState(0);

  const [form, setForm] = useState<ApplyForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [saveVersion, setSaveVersion] = useState(0);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const saved = mounted && tuitionId && saveVersion >= 0 ? isTuitionSaved(tuitionId) : false;
  const savedCount = mounted && saveVersion >= 0 ? readSavedTuitions().length : 0;

  const [ratingSummary, setRatingSummary] = useState<RatingSummary>({
    avgRating: 0,
    count: 0,
  });
  const [recentRatings, setRecentRatings] = useState<RatingItem[]>([]);
  const [ratingsLoading, setRatingsLoading] = useState(false);

  // Prefill name/email from the signed-in user when the user hasn't typed yet.
  const displayName = form.name || sessionUser?.name || "";
  const displayEmail = form.email || sessionUser?.email || "";

  useEffect(() => {
    if (!tuitionId) return;

    const controller = new AbortController();

    async function loadTuition() {
      setState("loading");

      try {
        // Try the single-tuition endpoint first.
        const singleResponse = await fetch(
          `${TUITIONS_API}/${encodeURIComponent(tuitionId)}`,
          { cache: "no-store", signal: controller.signal }
        );

        if (singleResponse.ok) {
          const data = (await singleResponse.json()) as unknown;

          // Some APIs return the document directly, others wrap it.
          const doc =
            data && typeof data === "object" && !Array.isArray(data)
              ? ((data as { tuition?: Tuition }).tuition ?? (data as Tuition))
              : null;

          const docId =
            doc && typeof doc === "object"
              ? ((doc as Tuition)._id ?? (doc as Tuition).id)
              : undefined;

          if (docId) {
            if (!controller.signal.aborted) {
              setTuition(doc as Tuition);
              setState("success");
            }
            return;
          }
        }

        // Fallback: fetch the list and find the matching tuition by _id.
        const listResponse = await fetch(TUITIONS_API, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!listResponse.ok) {
          throw new Error(`Request failed with status ${listResponse.status}`);
        }

        const list = (await listResponse.json()) as unknown;
        const items = Array.isArray(list) ? (list as Tuition[]) : [];
        const found = items.find(
          (item) => item._id === tuitionId || item.id === tuitionId
        );

        if (controller.signal.aborted) return;

        if (!found) {
          setTuition(null);
          setState("not-found");
          return;
        }

        setTuition(found);
        setState("success");
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState("error");
      }
    }

    void loadTuition();

    return () => controller.abort();
  }, [tuitionId, reloadToken]);

  useEffect(() => {
    if (!tuitionId) return;

    const controller = new AbortController();

    async function loadRatings() {
      setRatingsLoading(true);
      try {
        const response = await fetch(
          `/api/ratings?tuitionId=${encodeURIComponent(tuitionId)}`,
          { cache: "no-store", signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to load ratings");
        }

        const data = (await response.json()) as {
          avgRating?: number;
          count?: number;
          ratings?: RatingItem[];
        };

        if (controller.signal.aborted) return;

        setRatingSummary({
          avgRating: Number(data.avgRating ?? 0),
          count: Number(data.count ?? 0),
        });
        setRecentRatings(Array.isArray(data.ratings) ? data.ratings.slice(0, 3) : []);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        // Keep the page usable even if ratings fail to load.
        setRatingSummary({ avgRating: 0, count: 0 });
        setRecentRatings([]);
      } finally {
        if (!controller.signal.aborted) {
          setRatingsLoading(false);
        }
      }
    }

    void loadRatings();

    return () => controller.abort();
  }, [tuitionId]);

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!tuitionId) return;

    const name = displayName.trim();
    const email = displayEmail.trim();
    const phone = form.phone.trim();

    if (!name || !email || !phone) {
      toast.error("Please fill in name, email, and phone.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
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
      };

      const response = await fetch(APPLY_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to submit application");
      }

      toast.success("Application submitted", {
        description: "The mentor will review your request soon.",
      });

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

  /**
   * Free student hit the bookmark limit → open the upgrade popup + error toast.
   *
   * Bookmarks are still stored client-side today, so the local limit check
   * below is the "403". When a server-side bookmark API is added, call this
   * from its HTTP 403 branch as well:
   *   if (response.status === 403) openBookmarkLimitReached();
   */
  function openBookmarkLimitReached(count: number) {
    toast.error(
      `Free plan limit reached (${count}/${FREE_STUDENT_BOOKMARK_LIMIT}).`,
      { description: "Upgrade to Premium for unlimited bookmarks." }
    );
    setUpgradeOpen(true);
  }

  function handleToggleSave() {
    if (!tuitionId) return;

    const alreadySaved = isTuitionSaved(tuitionId);
    const currentCount = readSavedTuitions().length;
    const student = (planUser?.role ?? "").toLowerCase() === "student";

    // Free student bookmark limit: max 2
    if (!alreadySaved && student && !canBookmark(planUser, currentCount)) {
      openBookmarkLimitReached(currentCount);
      return;
    }

    const { saved: nextSaved } = toggleSavedTuition({
      id: tuitionId,
      title: tuition?.title?.trim() || "Untitled tuition",
      subject: tuition?.subject?.trim() || "",
      classLevel: tuition?.classLevel?.trim() || "",
      mode: tuition?.mode?.trim() || "",
      location: tuition?.location?.trim() || "",
      monthlyFee:
        tuition?.monthlyFee === null || tuition?.monthlyFee === undefined
          ? null
          : Number(tuition.monthlyFee),
      mentorName: tuition?.mentorName?.trim() || "MentorLagbe Mentor",
      bannerImage: tuition?.bannerImage?.trim() || "",
      savedAt: new Date().toISOString(),
    });

    setSaveVersion((value) => value + 1);
    toast.success(nextSaved ? "Tuition saved" : "Removed from saved", {
      description: nextSaved
        ? "You can find it in Saved Tuitions."
        : "This tuition was removed from your saved list.",
    });
  }

  const title = tuition?.title?.trim() || "Tuition details";
  const mentorDisplayName = tuition?.mentorName?.trim() || "MentorLagbe Mentor";

  // Role check (mock/simple): only signed-in students can apply.
  // TODO: replace with your real auth/role guard when the application flow is finalized.
  const role = (planUser?.role ?? "").toLowerCase();
  const isStudent = role === "student";
  const bookmarkLimitReached =
    mounted && !saved && isStudent && !canBookmark(planUser, savedCount);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-indigo-50/40">
      {state === "loading" ? <LoadingState /> : null}

      {state === "error" ? (
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 py-20 text-center">
          <AlertCircle className="size-8 text-destructive" />
          <p className="text-sm font-semibold text-slate-900">
            Couldn&apos;t load tuition details
          </p>
          <p className="text-xs text-slate-500">
            Make sure the API is running at {TUITIONS_API}.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => {
              setState("loading");
              setReloadToken((value) => value + 1);
            }}
          >
            <RefreshCw data-icon="inline-start" />
            Try again
          </Button>
        </div>
      ) : null}

      {state === "not-found" ? (
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 py-20 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Tuition not found
          </p>
          <p className="text-xs text-slate-500">
            This tuition may have been removed or the link is incorrect.
          </p>
          <Link
            href="/browse-tuitions"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "mt-2"
            )}
          >
            Back to Browse
          </Link>
        </div>
      ) : null}

      {state === "success" && tuition ? (
        <div className="mx-auto w-full max-w-6xl px-4 py-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Left column: tuition details */}
            <div className="lg:col-span-2">
              {/* Breadcrumb */}
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-1.5 text-xs text-indigo-500"
              >
                <Link href="/" className="hover:text-indigo-700 hover:underline">
                  Home
                </Link>
                <ChevronRight className="size-3.5 text-indigo-300" aria-hidden="true" />
                <Link
                  href="/browse-tuitions"
                  className="hover:text-indigo-700 hover:underline"
                >
                  Browse
                </Link>
                <ChevronRight className="size-3.5 text-indigo-300" aria-hidden="true" />
                <span className="truncate text-indigo-400">{title}</span>
              </nav>

              {/* Banner image */}
              <div className="relative mt-4 h-64 overflow-hidden rounded-2xl shadow-sm md:h-72">
                <BannerImage
                  key={tuition.bannerImage ?? tuitionId}
                  src={tuition.bannerImage}
                  alt={title}
                />
              </div>

              {/* Category pills */}
              <div className="mt-4 flex flex-wrap gap-2">
                {[tuition.subject, tuition.classLevel, tuition.mode]
                  .map((value) => value?.trim())
                  .filter((value): value is string => Boolean(value))
                  .map((value) => (
                    <Badge
                      key={value}
                      variant="outline"
                      className="rounded-full border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600"
                    >
                      {value}
                    </Badge>
                  ))}
              </div>

              {/* Title */}
              <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h1>

              {/* Info cards */}
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <InfoCard label="Fee" value={formatFee(tuition.monthlyFee)} />
                <InfoCard
                  label="Days/Week"
                  value={formatDaysPerWeek(tuition.daysPerWeek)}
                />
                <InfoCard
                  label="Schedule"
                  value={
                    tuition.classDays && tuition.classDays.length > 0
                      ? tuition.classDays.filter(Boolean).join(", ")
                      : "—"
                  }
                />
                <InfoCard label="Mode" value={tuition.mode?.trim() || "—"} />
              </div>

              {/* Description */}
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {tuition.description?.trim() ||
                  "No description was provided for this tuition yet."}
              </p>

              {/* Tutor card */}
              <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-sm font-semibold text-white">
                    {mentorDisplayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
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
                          ? `${ratingSummary.avgRating.toFixed(1)} (${ratingSummary.count} rating${
                              ratingSummary.count > 1 ? "s" : ""
                            })`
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
                    onSubmitted={(result) => {
                      setRatingSummary(result);
                      // Refresh recent reviews list after a new rating.
                      void fetch(`/api/ratings?tuitionId=${encodeURIComponent(tuitionId)}`, {
                        cache: "no-store",
                      })
                        .then((r) => r.json())
                        .then((data: { ratings?: RatingItem[] }) => {
                          setRecentRatings(
                            Array.isArray(data.ratings) ? data.ratings.slice(0, 3) : []
                          );
                        })
                        .catch(() => {});
                    }}
                  />
                </div>
              </div>

              {/* Ratings summary */}
              <Card className="mt-4 rounded-2xl border-indigo-100 py-0 shadow-sm">
                <CardHeader className="px-5 pt-5 pb-0">
                  <CardTitle className="text-base font-bold text-slate-900">
                    Ratings & Reviews
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-xl font-bold text-amber-600">
                        {ratingSummary.count > 0 ? ratingSummary.avgRating.toFixed(1) : "—"}
                      </div>
                      <div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={cn(
                                "size-4",
                                star <= Math.round(ratingSummary.avgRating) && ratingSummary.count > 0
                                  ? "fill-amber-400 text-amber-400"
                                  : "fill-transparent text-slate-300"
                              )}
                            />
                          ))}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {ratingSummary.count > 0
                            ? `Based on ${ratingSummary.count} rating${ratingSummary.count > 1 ? "s" : ""}`
                            : "No ratings yet. Be the first to rate."}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500">
                      Avg rating is calculated from saved database ratings.
                    </p>
                  </div>

                  {recentRatings.length > 0 ? (
                    <div className="mt-4 space-y-3">
                      {recentRatings.map((review, index) => (
                        <div
                          key={review._id ?? `${review.reviewerEmail ?? "review"}-${index}`}
                          className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-3"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-medium text-slate-800">
                              {review.reviewerName?.trim() || "Anonymous"}
                            </p>
                            <div className="flex items-center gap-1">
                              {Array.from({ length: 5 }).map((_, starIndex) => (
                                <Star
                                  key={starIndex}
                                  className={cn(
                                    "size-3.5",
                                    starIndex < Number(review.rating ?? 0)
                                      ? "fill-amber-400 text-amber-400"
                                      : "fill-transparent text-slate-300"
                                  )}
                                />
                              ))}
                            </div>
                          </div>
                          {review.comment?.trim() ? (
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                              {review.comment}
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </div>

            {/* Right column: apply form / notice */}
            <div className="lg:col-span-1">
              {!sessionPending && isStudent ? (
                <Card className="rounded-2xl border-indigo-100 py-0 shadow-sm">
                  <CardHeader className="px-5 pt-5 pb-0">
                    <CardTitle className="text-lg font-bold text-slate-900">
                      Apply for this Tuition
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    <form onSubmit={handleApply} className="space-y-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="apply-name" className="text-slate-700">
                          Name
                        </Label>
                        <Input
                          id="apply-name"
                          name="name"
                          value={displayName}
                          onChange={handleChange}
                          placeholder="Your full name"
                          className="h-10 border-indigo-100 bg-white"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="apply-email" className="text-slate-700">
                          Email
                        </Label>
                        <Input
                          id="apply-email"
                          name="email"
                          type="email"
                          value={displayEmail}
                          onChange={handleChange}
                          placeholder="you@example.com"
                          className="h-10 border-indigo-100 bg-white"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="apply-phone" className="text-slate-700">
                          Phone
                        </Label>
                        <Input
                          id="apply-phone"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          placeholder="01XXXXXXXXX"
                          className="h-10 border-indigo-100 bg-white"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label
                          htmlFor="apply-schedule"
                          className="text-slate-700"
                        >
                          Preferred schedule
                        </Label>
                        <Input
                          id="apply-schedule"
                          name="preferredSchedule"
                          value={form.preferredSchedule}
                          onChange={handleChange}
                          placeholder="e.g. Sat, Mon, Wed · 6:00 PM"
                          className="h-10 border-indigo-100 bg-white"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="apply-note" className="text-slate-700">
                          Learning note
                        </Label>
                        <Textarea
                          id="apply-note"
                          name="learningNote"
                          value={form.learningNote}
                          onChange={handleChange}
                          rows={3}
                          placeholder="Tell the mentor about your goals..."
                          className="border-indigo-100 bg-white"
                        />
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <Button
                          type="submit"
                          disabled={submitting}
                          className="h-11 w-full flex-1 rounded-full bg-amber-500 font-semibold text-white hover:bg-amber-600 disabled:opacity-60"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="animate-spin" />
                              Applying...
                            </>
                          ) : (
                            "Apply Now"
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleToggleSave}
                          disabled={bookmarkLimitReached}
                          aria-pressed={saved}
                          aria-label={
                            bookmarkLimitReached
                              ? "Bookmark limit reached"
                              : saved
                                ? "Remove from saved tuitions"
                                : "Save tuition"
                          }
                          title={
                            bookmarkLimitReached
                              ? `Free plan limit reached (${savedCount}/${FREE_STUDENT_BOOKMARK_LIMIT}). Upgrade to Premium for unlimited bookmarks.`
                              : undefined
                          }
                          className={cn(
                            "h-11 w-full rounded-full border-indigo-200 px-4 font-semibold sm:w-auto sm:shrink-0",
                            saved
                              ? "border-indigo-300 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                              : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                          )}
                        >
                          <Bookmark
                            data-icon="inline-start"
                            className={cn(saved && "fill-current")}
                          />
                          {bookmarkLimitReached
                            ? "Limit Reached"
                            : saved
                              ? "Saved"
                              : "Save"}
                        </Button>
                      </div>
                      {bookmarkLimitReached ? (
                        <div className="space-y-2">
                          <p className="text-xs text-red-600">
                            Free plan limit reached ({savedCount}/
                            {FREE_STUDENT_BOOKMARK_LIMIT}). Upgrade to Premium for
                            unlimited bookmarks.
                          </p>
                          <Button
                            type="button"
                            onClick={() => setUpgradeOpen(true)}
                            className="h-11 w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 font-semibold text-white shadow-lg shadow-orange-500/25 hover:from-amber-500 hover:to-orange-600 sm:w-auto"
                          >
                            <Crown data-icon="inline-start" />
                            Upgrade to Premium
                          </Button>
                        </div>
                      ) : null}
                    </form>
                  </CardContent>
                </Card>
              ) : (
                <Card className="rounded-2xl border-indigo-100 py-0 shadow-sm">
                  <CardHeader className="px-5 pt-5 pb-0">
                    <CardTitle className="text-lg font-bold text-slate-900">
                      Apply for this Tuition
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    <div className="space-y-3">
                      <Input
                        disabled
                        placeholder="Name"
                        className="h-10 border-indigo-100 bg-slate-50"
                      />
                      <Input
                        disabled
                        placeholder="Email"
                        className="h-10 border-indigo-100 bg-slate-50"
                      />
                      <Input
                        disabled
                        placeholder="Phone"
                        className="h-10 border-indigo-100 bg-slate-50"
                      />
                      <Input
                        disabled
                        placeholder="Preferred schedule"
                        className="h-10 border-indigo-100 bg-slate-50"
                      />
                      <Textarea
                        disabled
                        rows={3}
                        placeholder="Learning note"
                        className="border-indigo-100 bg-slate-50"
                      />
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <Button
                          type="button"
                          disabled
                          className={cn(
                            "h-11 w-full flex-1 cursor-not-allowed rounded-full bg-amber-300/60 font-semibold text-amber-900/60",
                            "hover:bg-amber-300/60"
                          )}
                        >
                          Apply Now (disabled)
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleToggleSave}
                          disabled={bookmarkLimitReached}
                          aria-pressed={saved}
                          aria-label={saved ? "Remove from saved tuitions" : "Save tuition"}
                          title={
                            bookmarkLimitReached
                              ? `Free plan limit reached (${savedCount}/${FREE_STUDENT_BOOKMARK_LIMIT}). Upgrade to Premium for unlimited bookmarks.`
                              : undefined
                          }
                          className={cn(
                            "h-11 w-full rounded-full border-indigo-200 px-4 font-semibold sm:w-auto sm:shrink-0",
                            saved
                              ? "border-indigo-300 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                              : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                          )}
                        >
                          <Bookmark
                            data-icon="inline-start"
                            className={cn(saved && "fill-current")}
                          />
                          {saved ? "Saved" : "Save"}
                        </Button>
                      </div>
                      {bookmarkLimitReached && (
                        <p className="text-xs text-red-600">
                          Free plan limit reached ({savedCount}/{FREE_STUDENT_BOOKMARK_LIMIT}). Upgrade to Premium for unlimited bookmarks.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Notice card */}
              <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
                <p className="text-xs text-indigo-500">
                  Only students can apply. Tutor/Admin view.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Quick-upgrade popup — shown when the free bookmark limit is hit */}
      <UpgradePlanModal
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        role="student"
        currentPlan={currentPlan}
        limit={FREE_STUDENT_BOOKMARK_LIMIT}
        usedCount={savedCount}
      />
    </div>
  );
}
