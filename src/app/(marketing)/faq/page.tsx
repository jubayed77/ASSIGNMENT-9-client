import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Help & FAQ | MentorLagbe",
  description: "Frequently asked questions about MentorLagbe.",
};

const faqs = [
  {
    question: "What is MentorLagbe?",
    answer:
      "MentorLagbe is an EdTech platform where students can find verified mentors and mentorship batches, and mentors can post tuitions and connect with students.",
  },
  {
    question: "How do I create an account?",
    answer:
      "Click Sign Up from the navbar, choose your role (Student or Mentor), and complete the registration form. After signing in, you can access your dashboard.",
  },
  {
    question: "Is MentorLagbe free to use?",
    answer:
      "Yes. You can start on the Free plan. Free students can save up to 2 tuitions and free mentors can post up to 16 tuitions. You can upgrade to a Pro plan for unlimited access and premium features.",
  },
  {
    question: "How do I find a mentor?",
    answer:
      "Go to Browse Tuitions, filter by subject/class/location, open a tuition post, and apply or save it for later.",
  },
  {
    question: "How do I become a mentor?",
    answer:
      "Sign up as a mentor, then go to your dashboard and post a tuition with your subject, schedule, mode, and fee details.",
  },
  {
    question: "What does the Premium plan include?",
    answer:
      "Premium gives unlimited access (bookmarks for students, tuition posts for mentors) plus premium benefits like a verified/premium badge and priority visibility/booking depending on your role. See the Pricing page for full details.",
  },
  {
    question: "How do I contact support?",
    answer:
      "You can reach us at hello@mentorlagbe.com or call +880 1700-000000 (Sat–Thu, 9am–8pm).",
  },
];

export default function FaqPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 md:px-6 md:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold tracking-wide text-indigo-600">Help & FAQ</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-foreground sm:text-4xl">
          Frequently asked questions
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
          Quick answers to common questions about using MentorLagbe.
        </p>
      </div>

      <div className="mt-10 space-y-3">
        {faqs.map((faq) => (
          <details
            key={faq.question}
            className="group rounded-2xl border border-border/60 bg-white dark:bg-card p-5 shadow-sm"
          >
            <summary className="cursor-pointer list-none pr-6 text-base font-semibold text-slate-900 dark:text-foreground marker:content-none">
              <span className="flex items-center justify-between gap-4">
                {faq.question}
                <span className="shrink-0 text-indigo-500 transition-transform group-open:rotate-45">+</span>
              </span>
            </summary>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{faq.answer}</p>
          </details>
        ))}
      </div>
    </main>
  );
}
