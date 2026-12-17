import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy | MentorLagbe",
  description: "How MentorLagbe uses cookies.",
};

const sections = [
  {
    title: "What are cookies?",
    body: "Cookies are small text files stored on your device when you visit a website. They help the site remember information about your visit.",
  },
  {
    title: "How we use cookies",
    body: "MentorLagbe uses cookies and similar technologies to keep you signed in, remember your preferences, protect your account, and understand how the platform is used so we can improve it.",
  },
  {
    title: "Types of cookies we use",
    body: "Essential cookies (required for login and core features), preference cookies (remember your settings), and basic analytics cookies (help us improve the product).",
  },
  {
    title: "Managing cookies",
    body: "You can control cookies through your browser settings. Disabling essential cookies may affect how MentorLagbe works, including sign-in and dashboard access.",
  },
  {
    title: "Contact",
    body: "If you have questions about our cookie use, contact us at hello@mentorlagbe.com.",
  },
];

export default function CookiesPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 md:px-6 md:py-16">
      <p className="text-sm font-semibold tracking-wide text-indigo-600">Legal</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-foreground sm:text-4xl">Cookie Policy</h1>
      <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
        Last updated: {new Date().getFullYear()}. This page explains how MentorLagbe uses cookies.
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
