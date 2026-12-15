"use client"

import { Card, CardContent } from "@/components/ui/card"

const steps = [
  {
    number: 1,
    title: "Sign up",
    description: "Choose Student or Mentor",
  },
  {
    number: 2,
    title: "Post / Search",
    description: "Mentors post, students filter",
  },
  {
    number: 3,
    title: "Apply",
    description: "Send a request in seconds",
  },
  {
    number: 4,
    title: "Learn",
    description: "Mentor accepts, class begins",
  },
]

export default function HowItWorks() {
  return (
    <section className="w-full bg-indigo-50/30 py-14">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-10 text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          How It Works
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <Card
              key={step.number}
              className="rounded-2xl border border-indigo-100 bg-white shadow-sm"
            >
              <CardContent className="flex flex-col items-center px-4 py-7 text-center">
                {/* Number Circle */}
                <div className="flex size-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                  {step.number}
                </div>

                {/* Title */}
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {step.title}
                </h3>

                {/* Description */}
                <p className="mt-1.5 text-xs text-indigo-500">
                  {step.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}