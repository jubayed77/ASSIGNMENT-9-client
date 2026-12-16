"use client"

import { useEffect, useState } from "react"
import { Star } from "lucide-react"
import { fetchUsers, fetchMentorTuitions, fetchRatings } from "@/lib/action"
import { StatsCard } from "@/components/StatsCard"

type User = {
  _id?: string
  role?: string
}

type Tuition = {
  _id?: string
  rating?: number
}

type RatingStatsResponse = {
  avgRating?: number
  count?: number
}

export default function TopStats() {
  const [loading, setLoading] = useState(true)
  const [counts, setCounts] = useState({
    mentors: 0,
    students: 0,
    tuitions: 0,
    avgRating: "0.0",
    ratingCount: 0,
  })

  useEffect(() => {
    // Load all platform stats in parallel
    async function loadStats() {
      try {
        const [users, tuitions, ratings] = await Promise.all([
          fetchUsers(),
          fetchMentorTuitions(),
          fetchRatings(),
        ])

        const ratingStats = (ratings ?? {}) as RatingStatsResponse

        const safeUsers = Array.isArray(users) ? (users as User[]) : []
        const safeTuitions = Array.isArray(tuitions) ? (tuitions as Tuition[]) : []

        // ১. Mentors ও Students গণনা
        const mentors = safeUsers.filter((u) => {
          const role = (u.role ?? "").toLowerCase()
          return role === "mentor"
        }).length

        const students = safeUsers.filter(
          (u) => (u.role ?? "").toLowerCase() === "student"
        ).length

        // ২. Tuitions গণনা
        const tuitionsCount = safeTuitions.length

        // ৩. Avg Rating হিসাব (database ratings থেকে)
        // Primary source: local DB ratings saved via /api/ratings.
        // Fallback: tuition.rating (external API) if DB has no ratings yet.
        let avgRatingValue = 0
        let ratingCount = Number(ratingStats?.count ?? 0)

        if (ratingCount > 0 && typeof ratingStats?.avgRating === "number") {
          avgRatingValue = Number(ratingStats.avgRating)
        } else {
          const rated = safeTuitions.filter((t) => typeof t.rating === "number")
          if (rated.length > 0) {
            avgRatingValue =
              rated.reduce((sum, t) => sum + (t.rating ?? 0), 0) / rated.length
            ratingCount = rated.length
          }
        }

        setCounts({
          mentors,
          students,
          tuitions: tuitionsCount,
          avgRating: avgRatingValue > 0 ? avgRatingValue.toFixed(1) : "0.0",
          ratingCount,
        })
      } catch {
        // API fail হলে fallback
        setCounts({
          mentors: 0,
          students: 0,
          tuitions: 0,
          avgRating: "0.0",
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
      value: loading ? "..." : `${counts.avgRating}★`,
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
        <h2 className="mb-10 text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Platform Stats
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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