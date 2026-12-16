"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card"
import { fetchMentorTuitions, fetchApplications } from "@/lib/action"

type Tuition = {
  _id: string
  title: string
  subject?: string
  classLevel?: string
  mode?: string
  mentorName?: string
  monthlyFee?: number
  bannerImage?: string
  approvalStatus?: string
}

type Application = {
  _id: string
  tuitionId?: string
}

export default function MostPopularTution() {
  const [tuitions, setTuitions] = useState<Tuition[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [tuitionData, appData] = await Promise.all([
          fetchMentorTuitions(),
          fetchApplications(),
        ])

        setTuitions(Array.isArray(tuitionData) ? (tuitionData as Tuition[]) : [])
        setApplications(
          Array.isArray(appData) ? (appData as Application[]) : []
        )
      } catch {
        toast.error("Failed to load featured tuitions")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // ১. শুধু Approved tuition নিবো
  const approvedTuitions = tuitions.filter(
    (t) => (t.approvalStatus ?? "").toLowerCase() === "approved"
  )

  // ২. Application count বের করে Top 6 নিবো
  const popularTuitions = approvedTuitions
    .map((tuition) => {
      const applyCount = applications.filter(
        (app) => String(app.tuitionId) === String(tuition._id)
      ).length
      return { ...tuition, applyCount }
    })
    .sort((a, b) => b.applyCount - a.applyCount)
    .slice(0, 6)

  if (loading) {
    return (
      <section id="most-popular" className="w-full scroll-mt-20 py-12">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Most Popular Tution
          </h2>
          <p className="mt-4 text-sm text-muted-foreground">Loading...</p>
        </div>
      </section>
    )
  }

  return (
    <section id="most-popular" className="w-full scroll-mt-20 bg-gradient-to-b from-indigo-50/60 via-white to-indigo-50/40 py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-8 text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Most Popular Tution
        </h2>

        {popularTuitions.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">
            No featured tuitions yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {popularTuitions.map((tuition) => (
              <Card
                key={tuition._id}
                className="group overflow-hidden rounded-2xl border border-indigo-100/70 bg-gradient-to-b from-white via-white to-indigo-50/70 py-0 shadow-lg shadow-indigo-500/10 ring-0 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/20 dark:border-white/10 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70"
              >
                {/* Gradient accent bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400" />

                {/* Banner Image / Gradient */}
                <div className="h-36 w-full overflow-hidden">
                  {tuition.bannerImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={tuition.bannerImage}
                      alt={tuition.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-indigo-200 via-violet-100 to-amber-100" />
                  )}
                </div>

                <CardHeader className="space-y-2 px-4 pt-4 pb-0">
                  {/* Subject + Mode Pills */}
                  <div className="flex items-center justify-between">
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
                      {tuition.mode || "Online"}
                    </Badge>
                  </div>

                  {/* Title */}
                  <h3 className="line-clamp-1 text-base font-bold text-slate-900 transition-colors group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-indigo-300">
                    {tuition.title}
                  </h3>

                  {/* Mentor */}
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {tuition.mentorName || "Unknown Mentor"}
                  </p>
                </CardHeader>

                <CardContent className="px-4 pt-3 pb-4">
                  <div className="flex items-center justify-between">
                    <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-lg font-extrabold text-transparent dark:from-indigo-400 dark:to-violet-400">
                      ৳{(tuition.monthlyFee ?? 0).toLocaleString()}
                    </span>

                    <Link
                      href={`/tuitions/${tuition._id}`}
                      className="inline-flex h-8 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3.5 text-xs font-semibold text-white shadow-md shadow-orange-500/30 transition hover:from-amber-500 hover:to-orange-600"
                    >
                      View Details
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}