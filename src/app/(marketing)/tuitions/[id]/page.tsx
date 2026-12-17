"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type ChangeEvent, type FormEvent } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";

import { addBookmark, createApplication, removeBookmark } from "@/lib/action";
import { authClient } from "@/lib/auth-client";
import { useBookmarks } from "@/lib/bookmark-store";
import { isTuitionSaved, readSavedTuitions, toggleSavedTuition } from "@/lib/saved-tuitions";
import { FREE_STUDENT_BOOKMARK_LIMIT, type PlanUser } from "@/lib/planLimits";
import { RatingDrawer } from "@/components/rating-drawer";
import { Badge } from "@/components/ui/badge";

import { BannerImage } from "@/components/tuition-details/BannerImage";
import { Breadcrumb } from "@/components/tuition-details/Breadcrumb";
import { InfoCard } from "@/components/tuition-details/InfoCard";
import { LoadingState } from "@/components/tuition-details/LoadingState";
import { ErrorState } from "@/components/tuition-details/ErrorState";
import { NotFoundState } from "@/components/tuition-details/NotFoundState";
import { RatingsCard } from "@/components/tuition-details/RatingsCard";
import { ApplyCard, type ApplyForm } from "@/components/tuition-details/ApplyCard";
import { DisabledApplyCard } from "@/components/tuition-details/DisabledApplyCard";
import { useTuitionDetails } from "@/components/tuition-details/hooks/useTuitionDetails";
import { useTuitionRatings } from "@/components/tuition-details/hooks/useTuitionRatings";
import { useApplicationStatus } from "@/components/tuition-details/hooks/useApplicationStatus";

const EMPTY_FORM: ApplyForm = { name: "", email: "", phone: "", preferredSchedule: "", learningNote: "" };
const emptySub = () => () => {};
const fmtFee = (fee?: number | null) => (fee == null || !Number.isFinite(Number(fee)) ? "Negotiable" : `৳${Number(fee).toLocaleString("en-US")}`);
const fmtDays = (v?: number | null) => (v == null || !Number.isFinite(Number(v)) ? "—" : String(Number(v)));

export default function TuitionDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const tuitionId = typeof params?.id === "string" ? params.id : "";
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const sessionUser = session?.user;
  const planUser = sessionUser as unknown as PlanUser | undefined;
  const bookmarks = useBookmarks(sessionUser?.email ?? null);
  const { tuition, state, errorMessage, retry } = useTuitionDetails(tuitionId);
  const { ratingSummary, recentRatings, ratingsLoading, reload: reloadRatings } = useTuitionRatings(tuitionId);
  const [form, setForm] = useState<ApplyForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [saveVersion, setSaveVersion] = useState(0);
  const mounted = useSyncExternalStore(emptySub, () => true, () => false);
  const saved = mounted && tuitionId ? bookmarks.ids.includes(tuitionId) || (saveVersion >= 0 && isTuitionSaved(tuitionId)) : false;
  const savedCount = bookmarks.status === "ready" ? bookmarks.used : mounted && saveVersion >= 0 ? readSavedTuitions().length : 0;
  const role = (planUser?.role ?? sessionUser?.role ?? "").toLowerCase();
  const isStudent = role === "student";
  const isPremiumUser = bookmarks.status === "ready" ? bookmarks.isPremium : planUser?.plan === "pro" || (planUser as { premium?: boolean } | undefined)?.premium === true;
  const { existingApplicationStatus, checkingApplication, setExistingApplicationStatus } = useApplicationStatus({
    tuitionId, enabled: !sessionPending && isStudent, studentEmail: sessionUser?.email ?? null, studentId: sessionUser?.id ?? null,
  });
  const alreadyApplied = Boolean(existingApplicationStatus);
  const bookmarkLimitReached = mounted && !saved && isStudent && !isPremiumUser && savedCount >= (bookmarks.limit ?? FREE_STUDENT_BOOKMARK_LIMIT);
  const displayName = form.name || sessionUser?.name || "";
  const displayEmail = form.email || sessionUser?.email || "";

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((c) => ({ ...c, [name]: value }));
  };

  const handleApply = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!tuitionId || alreadyApplied) { if (alreadyApplied) toast.error("You have already applied for this tuition."); return; }
    const name = displayName.trim(), email = displayEmail.trim(), phone = form.phone.trim();
    if (!name || !email || !phone) { toast.error("Please fill in name, email, and phone."); return; }
    setSubmitting(true);
    try {
      await createApplication({
        tuitionId, tuitionTitle: tuition?.title ?? "", mentorId: tuition?.mentorId ?? "", mentorName: tuition?.mentorName ?? "",
        mentorEmail: tuition?.mentorEmail ?? "", studentId: sessionUser?.id ?? "", studentName: name, studentEmail: email,
        studentPhone: phone, preferredSchedule: form.preferredSchedule.trim(), learningNote: form.learningNote.trim(),
        status: "pending", createdAt: new Date().toISOString(),
      });
      setExistingApplicationStatus("pending");
      toast.success("Application submitted", { description: "The mentor will review your request soon." });
      setForm((c) => ({ ...EMPTY_FORM, name: c.name, email: c.email }));
    } catch { toast.error("Could not submit application", { description: "Please try again in a moment." }); }
    finally { setSubmitting(false); }
  };

  const goToPricingForSaveLimit = () => {
    const r = typeof sessionUser?.role === "string" && sessionUser.role.toLowerCase() === "mentor" ? "mentor" : "student";
    toast.error("Free plan limit reached. Upgrade to save unlimited courses.");
    router.push(`/pricing?role=${r}&reason=bookmark_limit`);
  };

  const handleToggleSave = async () => {
    if (!tuitionId) return;
    if (!sessionUser) { router.push(`/signin?callbackUrl=${encodeURIComponent(`/tuitions/${tuitionId}`)}`); return; }
    if ((planUser?.role ?? sessionUser?.role ?? "").toLowerCase() !== "student") { toast.error("Only students can save tuitions. Please log in with a student account."); return; }
    const email = sessionUser.email ?? ""; if (!email) { toast.error("Please sign in again."); return; }
    const alreadySaved = saved;
    const payload = {
      id: tuitionId, title: tuition?.title?.trim() || "Untitled tuition", subject: tuition?.subject?.trim() || "",
      classLevel: tuition?.classLevel?.trim() || "", mode: tuition?.mode?.trim() || "", location: tuition?.location?.trim() || "",
      monthlyFee: tuition?.monthlyFee == null ? null : Number(tuition.monthlyFee), mentorName: tuition?.mentorName?.trim() || "MentorLagbe Mentor",
      bannerImage: tuition?.bannerImage?.trim() || "", savedAt: new Date().toISOString(),
    };
    try {
      if (alreadySaved) { await removeBookmark(email, tuitionId); toggleSavedTuition(payload); setSaveVersion((v) => v + 1); toast.success("Removed from saved"); }
      else {
        try { await addBookmark({ studentEmail: email, tuitionId }); toggleSavedTuition(payload); setSaveVersion((v) => v + 1); toast.success("Tuition saved"); }
        catch (error) { const m = error instanceof Error ? error.message : "Could not save tuition."; toast.error(m); if (m.toLowerCase().includes("limit") || m.toLowerCase().includes("upgrade")) goToPricingForSaveLimit(); }
      }
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not update saved tuitions"); }
  };

  const title = tuition?.title?.trim() || "Tuition details";
  const mentorDisplayName = tuition?.mentorName?.trim() || "MentorLagbe Mentor";

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-indigo-50/40 dark:bg-background">
      {state === "loading" ? <LoadingState /> : null}
      {state === "error" ? <ErrorState message={errorMessage} onRetry={retry} /> : null}
      {state === "not-found" ? <NotFoundState /> : null}
      {state === "success" && tuition ? (
        <div className="mx-auto w-full max-w-6xl px-4 py-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Breadcrumb title={title} />
              <div className="relative mt-4 h-64 overflow-hidden rounded-2xl shadow-sm md:h-72"><BannerImage src={tuition.bannerImage} alt={title} tuitionKey={tuitionId} /></div>
              <div className="mt-4 flex flex-wrap gap-2">
                {[tuition.subject, tuition.classLevel, tuition.mode].map((v) => v?.trim()).filter((v): v is string => Boolean(v)).map((v) => (
                  <Badge key={v} variant="outline" className="rounded-full border-indigo-200 bg-indigo-50 dark:bg-accent/30 px-3 py-1 text-xs font-medium text-indigo-600">{v}</Badge>
                ))}
              </div>
              <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-foreground sm:text-3xl">{title}</h1>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <InfoCard label="Fee" value={fmtFee(tuition.monthlyFee)} />
                <InfoCard label="Days/Week" value={fmtDays(tuition.daysPerWeek)} />
                <InfoCard label="Schedule" value={tuition.classDays?.filter(Boolean).join(", ") || "—"} />
                <InfoCard label="Mode" value={tuition.mode?.trim() || "—"} />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{tuition.description?.trim() || "No description was provided for this tuition yet."}</p>
              <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-indigo-100 dark:border-border bg-white dark:bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-indigo-50 dark:bg-accent/300 text-sm font-semibold text-white">{mentorDisplayName.charAt(0).toUpperCase()}</div>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900 dark:text-foreground">{mentorDisplayName}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-indigo-500">
                      <span>Mentor</span><span className="text-indigo-300">•</span>
                      <span className="inline-flex items-center gap-1"><Star className="size-3.5 fill-amber-400 text-amber-400" />{ratingsLoading ? "..." : ratingSummary.count > 0 ? `${ratingSummary.avgRating.toFixed(1)} (${ratingSummary.count} rating${ratingSummary.count > 1 ? "s" : ""})` : "No ratings yet"}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-500">Verified</Badge>
                  <RatingDrawer tuitionId={tuitionId} tuitionTitle={title} reviewerName={sessionUser?.name ?? ""} reviewerEmail={sessionUser?.email ?? ""} reviewerId={sessionUser?.id ?? ""} onSubmitted={async () => { await reloadRatings(); }} />
                </div>
              </div>
              <RatingsCard ratingSummary={ratingSummary} recentRatings={recentRatings} />
            </div>
            <div className="lg:col-span-1">
              {!sessionPending && isStudent ? (
                <ApplyCard form={form} displayName={displayName} displayEmail={displayEmail} onFormChange={handleChange} onApply={handleApply} submitting={submitting} checkingApplication={checkingApplication} alreadyApplied={alreadyApplied} existingApplicationStatus={existingApplicationStatus} saved={saved} bookmarkLimitReached={bookmarkLimitReached} onSaveToggle={() => { if (bookmarkLimitReached) goToPricingForSaveLimit(); else void handleToggleSave(); }} savedCount={savedCount} isPremiumUser={isPremiumUser} planUser={planUser} />
              ) : (
                <DisabledApplyCard planUserRole={role} saved={saved} bookmarkLimitReached={bookmarkLimitReached} onSaveToggle={() => { if (bookmarkLimitReached) goToPricingForSaveLimit(); else void handleToggleSave(); }} />
              )}
              <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-4"><p className="text-xs text-indigo-500">Only students can apply. Mentor/Admin view.</p></div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
