"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { fetchMentorTuitions, type Tuition } from "@/lib/api"
import { getTuitionImage } from "@/lib/tuitionImage"

// Picks the best popularity number from optional backend fields.
function getApplicationCount(tuition: Tuition): number | null {
  const value = tuition.applicationCount
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

// Sorts approved tuitions by applicationCount DESC, or createdAt DESC as fallback.
function sortPopularTuitions(items: Tuition[]): Tuition[] {
  return [...items].sort((a, b) => {
    const countA = getApplicationCount(a)
    const countB = getApplicationCount(b)

    if (countA !== null || countB !== null) {
      return (countB ?? -1) - (countA ?? -1)
    }

    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0
    return dateB - dateA
  })
}

export default function MostPopularTution() {
  const [tuitions, setTuitions] = useState<Tuition[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadPopularTuitions() {
      setLoading(true)
      setErrorMessage(null)

      try {
        const data = await fetchMentorTuitions()
        if (cancelled) return

        const list = Array.isArray(data) ? data : []
        console.log("[MostPopular] total tuitions:", list.length)

        const filtered = list.filter(
          (tuition) => (tuition.approvalStatus ?? "approved") === "approved"
        )
        console.log("[MostPopular] after filter:", filtered.length)

        const top6 = sortPopularTuitions(filtered).slice(0, 6)
        console.log(
          "[MostPopular] top 6:",
          top6.map((t) => t.title)
        )

        setTuitions(top6)
      } catch (error) {
        if (cancelled) return
        const message =
          error instanceof Error && error.message
            ? error.message
            : "Something went wrong. Please try again."
        console.log("[MostPopular] error:", message)
        setErrorMessage(message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadPopularTuitions()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section
      id="most-popular"
      className="w-full scroll-mt-20 bg-gradient-to-b from-indigo-50/60 via-white to-indigo-50/40 py-12"
    >
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-8 text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Most Popular Tution
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-2xl border border-indigo-100 bg-white"
              />
            ))}
          </div>
        ) : errorMessage ? (
          <div className="rounded-xl border border-red-100 bg-red-50/60 px-6 py-8 text-center">
            <p className="text-sm font-semibold text-red-700">
              Couldn&apos;t load popular tuitions
            </p>
            <p className="mt-1 text-xs text-red-600">{errorMessage}</p>
          </div>
        ) : tuitions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-indigo-100 bg-white/60 px-6 py-10 text-center">
            <p className="text-sm font-semibold text-slate-900">
              No popular tuitions found
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Approved tuitions will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tuitions.map((tuition) => {
              const image = getTuitionImage(tuition)

              return (
              <Card
                key={tuition._id}
                className="group overflow-hidden rounded-2xl border border-indigo-100/70 bg-gradient-to-b from-white via-white to-indigo-50/70 py-0 shadow-lg shadow-indigo-500/10 ring-0 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/20 dark:border-white/10 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400" />

                <div className="relative h-36 w-full overflow-hidden">
                  {image ? (
                    <Image
                      src={image}
                      alt={tuition.title}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-indigo-200 via-violet-100 to-amber-100" />
                  )}
                </div>

                <CardHeader className="space-y-2 px-4 pt-4 pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className="border-transparent bg-gradient-to-r from-indigo-500 to-violet-500 px-2.5 text-[11px] font-semibold text-white shadow-sm shadow-indigo-500/30"
                    >
                      {tuition.subject || "General"}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="border-slate-200 bg-white/90 px-2.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-slate-300"
                    >
                      {tuition.classLevel || "Class N/A"}
                    </Badge>
                  </div>

                  <h3 className="line-clamp-1 text-base font-bold text-slate-900 transition-colors group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-indigo-300">
                    {tuition.title}
                  </h3>

                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {Array.isArray(tuition.classDays) && tuition.classDays.length > 0
                      ? tuition.classDays.join(", ")
                      : "Schedule not set"}
                  </p>
                </CardHeader>

                <CardContent className="px-4 pt-3 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-lg font-extrabold text-transparent dark:from-indigo-400 dark:to-violet-400">
                      ৳{(tuition.monthlyFee ?? 0).toLocaleString()}
                    </span>

                    <Link
                      href={`/tuitions/${tuition._id}`}
                      className="inline-flex min-h-11 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-4 text-xs font-semibold text-white shadow-md shadow-orange-500/30 transition hover:from-amber-500 hover:to-orange-600"
                    >
                      View Details
                    </Link>
                  </div>
                </CardContent>
              </Card>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
