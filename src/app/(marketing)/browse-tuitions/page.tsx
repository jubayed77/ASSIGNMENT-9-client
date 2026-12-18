"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import { fetchMentorTuitions } from "@/lib/action";
import { getTuitionImage } from "@/lib/tuitionImage";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";

const PAGE_SIZE = 6;

type Tuition = {
  _id?: string;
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
  image?: string;
  bannerImage?: string;
  mentorName?: string;
  approvalStatus?: string;
  isActive?: boolean;
  createdAt?: string;
};

type LoadState = "loading" | "success" | "error";

type Filters = {
  query: string;
  subject: string;
  classLevel: string;
  mode: string;
};

const INITIAL_FILTERS: Filters = {
  query: "",
  subject: "all",
  classLevel: "all",
  mode: "all",
};

const MODES = ["Online", "Offline"];

function tuitionKey(tuition: Tuition, index: number) {
  return tuition._id ?? `${tuition.title ?? "tuition"}-${index}`;
}

function formatFee(fee: number | null | undefined) {
  if (fee === null || fee === undefined || !Number.isFinite(fee)) {
    return "Negotiable";
  }
  return `৳${fee.toLocaleString("en-US")}`;
}

function mentorName(tuition: Tuition) {
  return tuition.mentorName?.trim() || "MentorLagbe Mentor";
}

function pageItems(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const visible = new Set([1, total, current - 1, current, current + 1]);
  const pages = [...visible]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const items: (number | "ellipsis")[] = [];
  pages.forEach((page, index) => {
    if (index > 0 && page - pages[index - 1] > 1) {
      items.push("ellipsis");
    }
    items.push(page);
  });
  return items;
}

function TuitionBanner({
  src,
  alt,
  sizes,
}: {
  src?: string;
  alt: string;
  sizes: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="h-full w-full bg-[linear-gradient(135deg,#c7d2fe_0%,#e9e4f9_45%,#fde9b8_100%)] dark:opacity-80"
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
      sizes={sizes}
      className="object-cover transition-transform duration-300 group-hover:scale-105"
      onError={() => setFailed(true)}
    />
  );
}

function TuitionCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-indigo-100 dark:border-border/70 bg-white shadow-lg shadow-indigo-500/10">
      <Skeleton className="aspect-[2.05/1] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <div className="flex justify-between">
          <Skeleton className="h-4 w-16 rounded-full" />
          <Skeleton className="h-4 w-14 rounded-full" />
        </div>
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-7 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export default function BrowseTuitionsPage() {
  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [draftFilters, setDraftFilters] = useState<Filters>(INITIAL_FILTERS);
  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();

    fetchMentorTuitions(controller.signal)
      .then((data: unknown) => {
        if (controller.signal.aborted) return;
        const list = Array.isArray(data) ? (data as Tuition[]) : [];
        const publicList = list
          .filter(
            (tuition) =>
              tuition.approvalStatus === "approved" && tuition.isActive !== false
          )
          .sort((a, b) => {
            const left = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const right = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return right - left;
          });
        setTuitions(publicList);
        setState("success");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error && error.message
            ? error.message
            : "Something went wrong. Please try again.";
        setErrorMessage(message);
        setState("error");
      });

    return () => controller.abort();
  }, [reloadToken]);

  const subjectOptions = useMemo(() => {
    const values = tuitions
      .map((tuition) => tuition.subject?.trim())
      .filter((value): value is string => Boolean(value));
    return [...new Set(values)].sort((a, b) => a.localeCompare(b));
  }, [tuitions]);

  const classOptions = useMemo(() => {
    const values = tuitions
      .map((tuition) => tuition.classLevel?.trim())
      .filter((value): value is string => Boolean(value));
    return [...new Set(values)].sort((a, b) => a.localeCompare(b));
  }, [tuitions]);

  const filteredTuitions = useMemo(() => {
    const query = filters.query.trim().toLowerCase();

    return tuitions.filter((tuition) => {
      const matchesQuery =
        !query ||
        tuition.title?.toLowerCase().includes(query) ||
        tuition.subject?.toLowerCase().includes(query);
      const matchesSubject =
        filters.subject === "all" ||
        tuition.subject?.toLowerCase() === filters.subject.toLowerCase();
      const matchesClass =
        filters.classLevel === "all" ||
        tuition.classLevel?.toLowerCase() === filters.classLevel.toLowerCase();
      const matchesMode =
        filters.mode === "all" ||
        tuition.mode?.toLowerCase() === filters.mode.toLowerCase();

      return matchesQuery && matchesSubject && matchesClass && matchesMode;
    });
  }, [tuitions, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredTuitions.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleTuitions = filteredTuitions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const hasFilters =
    filters.query.trim() !== "" ||
    filters.subject !== "all" ||
    filters.classLevel !== "all" ||
    filters.mode !== "all";

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFilters({ ...draftFilters, query: draftFilters.query.trim() });
    setPage(1);
  };

  const clearFilters = () => {
    setDraftFilters(INITIAL_FILTERS);
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  const handleRetry = () => {
    setErrorMessage(null);
    setState("loading");
    setReloadToken((token) => token + 1);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-accent/25 dark:bg-background">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 md:py-12 lg:px-8">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Browse All Tuitions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Search by title or subject, then filter.
          </p>
        </header>

        <form
          onSubmit={handleSearch}
          role="search"
          className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-[minmax(0,1fr)_140px_140px_140px_auto]"
        >
          <Input
            value={draftFilters.query}
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                query: event.target.value,
              }))
            }
            placeholder="Search..."
            aria-label="Search tuitions by title or subject"
            className="min-h-11 rounded-lg border-border/70 bg-card text-sm shadow-sm"
          />

          <Select
            value={draftFilters.subject === "all" ? null : draftFilters.subject}
            onValueChange={(value) =>
              setDraftFilters((current) => ({
                ...current,
                subject: typeof value === "string" ? value : "all",
              }))
            }
          >
            <SelectTrigger
              className="min-h-11 w-full rounded-lg border-border/70 bg-card text-sm shadow-sm"
              aria-label="Filter by subject"
            >
              <SelectValue placeholder="Subject" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All subjects</SelectItem>
              {subjectOptions.map((subject) => (
                <SelectItem key={subject} value={subject}>
                  {subject}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={
              draftFilters.classLevel === "all"
                ? null
                : draftFilters.classLevel
            }
            onValueChange={(value) =>
              setDraftFilters((current) => ({
                ...current,
                classLevel: typeof value === "string" ? value : "all",
              }))
            }
          >
            <SelectTrigger
              className="min-h-11 w-full rounded-lg border-border/70 bg-card text-sm shadow-sm"
              aria-label="Filter by class"
            >
              <SelectValue placeholder="Class" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All classes</SelectItem>
              {classOptions.map((classLevel) => (
                <SelectItem key={classLevel} value={classLevel}>
                  {classLevel}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={draftFilters.mode === "all" ? null : draftFilters.mode}
            onValueChange={(value) =>
              setDraftFilters((current) => ({
                ...current,
                mode: typeof value === "string" ? value : "all",
              }))
            }
          >
            <SelectTrigger
              className="min-h-11 w-full rounded-lg border-border/70 bg-card text-sm shadow-sm"
              aria-label="Filter by mode"
            >
              <SelectValue placeholder="Mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All modes</SelectItem>
              {MODES.map((mode) => (
                <SelectItem key={mode} value={mode}>
                  {mode}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="submit"
            className="min-h-11 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-6 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:from-amber-500 hover:to-orange-600"
          >
            Search
          </Button>
        </form>

        {state === "loading" ? (
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <TuitionCardSkeleton key={index} />
            ))}
          </div>
        ) : null}

        {state === "error" ? (
          <div className="mt-7 flex flex-col items-center gap-2 rounded-xl bg-card px-6 py-16 text-center ring-1 ring-foreground/10">
            <AlertCircle className="size-8 text-destructive" />
            <p className="text-sm font-semibold text-foreground">
              Couldn&apos;t load tuitions
            </p>
            <p className="text-xs text-muted-foreground">
              {errorMessage || "Something went wrong. Please try again."}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={handleRetry}
            >
              <RefreshCw data-icon="inline-start" />
              Try again
            </Button>
          </div>
        ) : null}

        {state === "success" && visibleTuitions.length === 0 ? (
          <EmptyState
            className="mt-7"
            title="No tuitions found"
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "Approved tuitions will appear here when mentors post them."
            }
            actionLabel={hasFilters ? "Clear filters" : undefined}
            onAction={hasFilters ? clearFilters : undefined}
          />
        ) : null}

        {state === "success" && visibleTuitions.length > 0 ? (
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTuitions.map((tuition, index) => {
              const key = tuitionKey(tuition, index);
              const title = tuition.title?.trim() || "Untitled tuition";
              const image = getTuitionImage(tuition);

              return (
                <article
                  key={key}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-indigo-100 dark:border-border/70 bg-gradient-to-b from-white via-white to-indigo-50/70 shadow-lg shadow-indigo-500/10 ring-0 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/20 dark:border-white/10 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70"
                >
                  <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400" />

                  <div className="relative aspect-[2.05/1] w-full overflow-hidden bg-accent/40">
                    <TuitionBanner
                      key={image || key}
                      src={image}
                      alt={title}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant="secondary"
                        className="border-transparent bg-gradient-to-r from-indigo-500 to-violet-500 px-2.5 text-[10px] font-semibold text-white shadow-sm shadow-indigo-500/30"
                      >
                        {tuition.subject?.trim() || "General"}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="border-slate-200 bg-white/90 dark:bg-card/90 px-2.5 text-[10px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-slate-300"
                      >
                        {tuition.mode?.trim() || "—"}
                      </Badge>
                    </div>

                    <h2 className="mt-3 line-clamp-2 text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-indigo-700">
                      {title}
                    </h2>
                    <p className="mt-1 truncate text-xs font-medium text-muted-foreground">
                      {mentorName(tuition)}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                      <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-base font-extrabold text-transparent dark:from-indigo-400 dark:to-violet-400">
                        {formatFee(tuition.monthlyFee)}
                      </span>
                      {tuition._id ? (
                        <Link
                          href={`/tuitions/${tuition._id}`}
                          className={cn(
                            buttonVariants({ size: "sm" }),
                            "min-h-11 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-4 text-xs font-semibold text-white shadow-md shadow-orange-500/25 hover:from-amber-500 hover:to-orange-600"
                          )}
                        >
                          View Details
                        </Link>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          disabled
                          className="min-h-11 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-4 text-xs font-semibold text-white shadow-md shadow-orange-500/25"
                        >
                          View Details
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}

        {state === "success" && totalPages > 1 ? (
          <Pagination className="mt-8">
            <PaginationContent className="gap-1.5">
              <PaginationItem>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  className="size-11 rounded-full border-primary/30 bg-card text-primary hover:bg-accent"
                  disabled={currentPage === 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  aria-label="Go to previous page"
                >
                  <ChevronLeft />
                </Button>
              </PaginationItem>

              {pageItems(currentPage, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis className="text-primary/60" />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <Button
                      type="button"
                      variant={item === currentPage ? "ghost" : "outline"}
                      size="icon-sm"
                      className={cn(
                        "size-11 rounded-full text-xs font-semibold",
                        item === currentPage
                          ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-orange-500/30 hover:from-amber-500 hover:to-orange-600 hover:text-white"
                          : "border-primary/30 bg-card text-primary hover:bg-accent"
                      )}
                      onClick={() => setPage(item)}
                      aria-current={item === currentPage ? "page" : undefined}
                      aria-label={`Go to page ${item}`}
                    >
                      {item}
                    </Button>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  className="size-11 rounded-full border-primary/30 bg-card text-primary hover:bg-accent"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  aria-label="Go to next page"
                >
                  <ChevronRight />
                </Button>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        ) : null}
      </div>

    </div>
  );
}
