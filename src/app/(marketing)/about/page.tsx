import type { Metadata } from "next";
import { BookOpen, ShieldCheck, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | MentorLagbe",
  description: "Learn about MentorLagbe — a trusted platform connecting students with verified mentors.",
};

const values = [
  {
    icon: ShieldCheck,
    title: "Trusted & Verified",
    description:
      "We focus on verified mentors and transparent tuition posts so students can learn with confidence.",
  },
  {
    icon: Users,
    title: "Built for Community",
    description:
      "MentorLagbe connects students, guardians, and mentors in one simple place to make learning accessible.",
  },
  {
    icon: BookOpen,
    title: "Learning That Fits",
    description:
      "From one-on-one mentoring to group batches, online or offline — find the format that works for you.",
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold tracking-wide text-indigo-600">About MentorLagbe</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-foreground sm:text-4xl">
          Making quality mentorship easy to find
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
          MentorLagbe is an EdTech platform that helps students discover verified mentors and
          mentorship batches — nearby or online. Our goal is simple: connect the right student
          with the right mentor, with clarity and trust.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {values.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-border/60 bg-white dark:bg-card p-6 shadow-sm"
            >
              <div className="inline-flex size-11 items-center justify-center rounded-xl bg-indigo-50 dark:bg-accent/30 text-indigo-600">
                <Icon className="size-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-foreground">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.description}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 rounded-2xl border border-indigo-100 dark:border-border bg-indigo-50/50 dark:bg-accent/40 p-6 md:p-8">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-foreground">Our mission</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          We believe every student deserves access to the right guidance. MentorLagbe reduces the
          friction of finding mentors by bringing listings, applications, and trusted profiles into
          one platform — so students can focus on learning and mentors can focus on teaching.
        </p>
      </div>
    </main>
  );
}
