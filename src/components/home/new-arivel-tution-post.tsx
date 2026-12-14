"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card"

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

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
  createdAt?: string
}

export default function NewArrivalTuitions() {
  const [tuitions, setTuitions] = useState<Tuition[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch(`${API_BASE}/mentor-tuition-post`)
        const data = await res.json()

        // ১. শুধু Approved tuition নিবো
        const approved = (Array.isArray(data) ? data : []).filter(
          (t: Tuition) => (t.approvalStatus ?? "").toLowerCase() === "approved"
        )

        // ২. নতুন যোগ হওয়া গুলো আগে (createdAt অনুযায়ী descending)
        const sorted = approved.sort((a: Tuition, b: Tuition) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0
          return dateB - dateA
        })

        // ৩. Top 3 নিবো
        setTuitions(sorted.slice(0, 3))
      } catch {
        toast.error("Failed to load new arrivals")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  if (loading) {
    return (
      <section className="w-full py-12">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            New Arrivals
          </h2>
          <p className="mt-4 text-sm text-muted-foreground">Loading...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="w-full bg-gradient-to-b from-indigo-50/50 via-white to-indigo-50/30 py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-8 text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          New Arrivals
        </h2>

        {tuitions.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">
            No new tuitions yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tuitions.map((tuition) => (
              <Card
                key={tuition._id}
                className="overflow-hidden rounded-2xl border border-indigo-100 bg-white py-0 shadow-sm transition-shadow hover:shadow-md"
              >
                {/* Banner Image / Gradient */}
                <div className="h-36 w-full overflow-hidden">
                  {tuition.bannerImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={tuition.bannerImage}
                      alt={tuition.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-r from-indigo-100 via-slate-200 to-amber-100" />
                  )}
                </div>

                <CardHeader className="space-y-2 px-4 pt-4 pb-0">
                  {/* Subject + Mode Pills */}
                  <div className="flex items-center justify-between">
                    <Badge
                      variant="outline"
                      className="rounded-full border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-600"
                    >
                      {tuition.subject || "General"}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="rounded-full border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-600"
                    >
                      {tuition.mode || "Online"}
                    </Badge>
                  </div>

                  {/* Title */}
                  <h3 className="line-clamp-1 text-base font-bold text-slate-900">
                    {tuition.title}
                  </h3>

                  {/* Tutor */}
                  <p className="text-xs text-indigo-500">
                    {tuition.mentorName || "Unknown Tutor"}
                  </p>
                </CardHeader>

                <CardContent className="px-4 pt-3 pb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-indigo-600">
                      ৳{(tuition.monthlyFee ?? 0).toLocaleString()}
                    </span>

                    <Button
                    //   asChild
                      size="sm"
                      className="h-8 rounded-full bg-amber-400 px-3 text-xs font-semibold text-amber-950 hover:bg-amber-500"
                    >
                      <Link href={`/tuitions/${tuition._id}`}>
                        View Details
                      </Link>
                    </Button>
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