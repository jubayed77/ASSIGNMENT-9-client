import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | MentorLagbe",
  description: "The terms for using MentorLagbe.",
};

const sections = [
  {
    title: "Using MentorLagbe",
    body: "By using MentorLagbe, you agree to use the platform lawfully and respectfully. You are responsible for the information you provide in your profile, tuition posts, and applications.",
  },
  {
    title: "Accounts",
    body: "You must provide accurate account information and keep your login credentials secure. You are responsible for activity under your account.",
  },
  {
    title: "Mentor and student conduct",
    body: "Mentors and students must communicate honestly and professionally. MentorLagbe may suspend or remove accounts that post misleading content, spam, or abusive behavior.",
  },
  {
    title: "Listings and applications",
    body: "Tuition posts and applications are user-provided. MentorLagbe aims to maintain a trusted platform but does not guarantee outcomes such as hiring, earnings, or academic results.",
  },
  {
    title: "Payments and plans",
    body: "Paid plan features (when available) are described on the Pricing page. Any payment processing is handled securely through our payment provider.",
  },
  {
    title: "Changes to these terms",
    body: "We may update these terms from time to time. Continued use of the platform after updates means you accept the revised terms.",
  },
  {
    title: "Contact",
    body: "Questions about these terms? Contact us at hello@mentorlagbe.com.",
  },
];

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 md:px-6 md:py-16">
      <p className="text-sm font-semibold tracking-wide text-indigo-600">Legal</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-foreground sm:text-4xl">Terms of Service</h1>
      <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
        Last updated: {new Date().getFullYear()}. Please read these terms before using MentorLagbe.
      </p>

      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-foreground">{section.title}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{section.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
