import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | MentorLagbe",
  description: "How MentorLagbe collects and uses your information.",
};

const sections = [
  {
    title: "Information we collect",
    body: "We collect information you provide when you create an account or use MentorLagbe, such as your name, email address, role (student/mentor), profile details, and tuition or application information you submit.",
  },
  {
    title: "How we use your information",
    body: "We use your information to operate the platform, connect students with mentors, manage accounts and applications, improve our services, and communicate important updates.",
  },
  {
    title: "Sharing of information",
    body: "We do not sell your personal information. Limited information (such as a mentor profile or tuition post) is shown to other users as needed to provide the service. We may share data when required by law.",
  },
  {
    title: "Data security",
    body: "We take reasonable technical and organizational measures to protect your data. However, no online service can guarantee absolute security.",
  },
  {
    title: "Your choices",
    body: "You can update your profile information from your dashboard. If you need help with your account or data, contact us at hello@mentorlagbe.com.",
  },
  {
    title: "Contact",
    body: "For privacy-related questions, contact us at hello@mentorlagbe.com.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 md:px-6 md:py-16">
      <p className="text-sm font-semibold tracking-wide text-indigo-600">Legal</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-foreground sm:text-4xl">Privacy Policy</h1>
      <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
        Last updated: {new Date().getFullYear()}. This page explains how MentorLagbe handles your
        information.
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
