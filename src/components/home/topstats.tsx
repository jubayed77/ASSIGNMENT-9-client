"use client"

import { useEffect, useState } from "react"
import { Star } from "lucide-react"
import { fetchPlatformStats } from "@/lib/action"
import { StatsCard } from "@/components/StatsCard"
import { Card, CardContent } from "@/components/ui/card"

type PlatformStats = {
  mentors: number
  students: number
  tuitions: number
  avgRating: number
  ratingCount: number
}

export default function TopStats() {
  const [loading, setLoading] = useState(true)
  const [counts, setCounts] = useState<PlatformStats>({
    mentors: 0,
    students: 0,
    tuitions: 0,
    avgRating: 0,
    ratingCount: 0,
  })

  useEffect(() => {
    async function loadStats() {
      try {
        const data = (await fetchPlatformStats()) as PlatformStats
        setCounts({
          mentors: Number(data?.mentors ?? 0),
          students: Number(data?.students ?? 0),
          tuitions: Number(data?.tuitions ?? 0),
          avgRating: Number(data?.avgRating ?? 0),
          ratingCount: Number(data?.ratingCount ?? 0),
        })
      } catch {
        setCounts({
          mentors: 0,
          students: 0,
          tuitions: 0,
          avgRating: 0,
          ratingCount: 0,
        })
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  const stats = [
    { label: "Mentors", value: counts.mentors.toLocaleString() },
    { label: "Students", value: counts.students.toLocaleString() },
    { label: "Tuitions", value: counts.tuitions.toLocaleString() },
    {
      label: "Avg Rating",
      value: loading ? "..." : `${counts.avgRating.toFixed(1)}★`,
      hint:
        !loading && counts.ratingCount > 0
          ? `From ${counts.ratingCount} rating${counts.ratingCount > 1 ? "s" : ""}`
          : !loading
          ? "No ratings yet"
          : undefined,
    },
  ]

  return (
    <section className="w-full bg-indigo-50/30 py-14">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-10 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground sm:text-3xl">
          Platform Stats
        </h2>

        <Card className="rounded-2xl border border-indigo-100 dark:border-border bg-white dark:bg-card shadow-sm sm:hidden">
          <CardContent className="grid grid-cols-2 gap-x-4 gap-y-6 px-4 py-6">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col items-center text-center">
                <p className="text-xs font-medium text-indigo-500">{stat.label}</p>
                <p className="mt-2 flex items-center gap-1.5 text-2xl font-extrabold text-indigo-600">
                  {stat.label === "Avg Rating" && !loading ? (
                    <Star className="size-5 fill-amber-400 text-amber-400" />
                  ) : null}
                  <span>{stat.value}</span>
                </p>
                {"hint" in stat && stat.hint ? (
                  <p className="mt-1 text-[11px] text-slate-500">{stat.hint}</p>
                ) : null}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatsCard
              key={stat.label}
              label={stat.label}
              value={stat.value}
              hint={"hint" in stat ? stat.hint : undefined}
              icon={
                stat.label === "Avg Rating" && !loading ? (
                  <Star className="size-5 fill-amber-400 text-amber-400" />
                ) : undefined
              }
            />
          ))}
        </div>
      </div>
    </section>
  )
}