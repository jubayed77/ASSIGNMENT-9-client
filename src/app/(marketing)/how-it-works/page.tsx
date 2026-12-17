import type { Metadata } from "next";
import { CheckCircle2, Search, UserPlus, GraduationCap } from "lucide-react";

export const metadata: Metadata = {
  title: "How It Works | MentorLagbe",
  description: "See how students and mentors get started on MentorLagbe.",
};

const studentSteps = [
  {
    icon: Search,
    title: "Browse tuitions",
    description: "Explore verified tuition posts by subject, class, location, and budget.",
  },
  {
    icon: UserPlus,
    title: "Apply or save",
    description: "Apply to the right tuition or save it for later from your dashboard.",
  },
  {
    icon: GraduationCap,
    title: "Start learning",
    description: "Connect with your mentor and begin your learning journey with confidence.",
  },
];

const mentorSteps = [
  "Create your mentor account and complete your profile.",
  "Post a tuition with subject, schedule, and fee details.",
  "Receive student applications and manage them from your dashboard.",
  "Teach, grow your reputation, and unlock Premium benefits.",
];

export default function HowItWorksPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold tracking-wide text-indigo-600">How It Works</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-foreground sm:text-4xl">
          Get started in a few simple steps
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
          MentorLagbe makes it easy for students to find the right mentor and for mentors to
          reach the right students.
        </p>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-foreground">For students</h2>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          {studentSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-2xl border border-border/60 bg-white dark:bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="inline-flex size-11 items-center justify-center rounded-xl bg-indigo-50 dark:bg-accent/30 text-indigo-600">
                    <Icon className="size-5" />
                  </div>
                  <span className="text-sm font-semibold text-indigo-600">Step {index + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{step.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-border/60 bg-white dark:bg-card p-6 shadow-sm md:p-8">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-foreground">For mentors</h2>
        <ul className="mt-5 space-y-4">
          {mentorSteps.map((step) => (
            <li key={step} className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
              <span className="text-sm leading-6 text-slate-700 dark:text-slate-200">{step}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
