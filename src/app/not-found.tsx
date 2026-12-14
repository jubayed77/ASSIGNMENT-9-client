import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, Home, Search, UserPlus } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found | MentorLagbe",
  description: "The page you were looking for could not be found.",
};

const suggestions = [
  {
    href: "/",
    icon: Home,
    label: "Home",
    description: "Start from the main page",
  },
  {
    href: "/browse-tuitions",
    icon: BookOpen,
    label: "Browse tuitions",
    description: "Find the right tutor or class",
  },
  // {
  //   href: "/signup",
  //   icon: UserPlus,
  //   label: "Create an account",
  //   description: "Join as a student or mentor",
  // },
];

function NotFoundIllustration() {
  return (
    <svg
      viewBox="0 0 420 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full"
      role="img"
      aria-label="A magnifying glass looking over an empty page"
    >
      {/* Background blobs */}
      <circle cx="210" cy="165" r="130" className="fill-primary/5" />
      <circle cx="120" cy="100" r="46" className="fill-primary/[0.07]" />
      <circle cx="320" cy="230" r="34" className="fill-amber-400/10" />

      {/* Decorative dots */}
      <circle cx="72" cy="210" r="3" className="fill-primary/30" />
      <circle cx="352" cy="92" r="3" className="fill-primary/30" />
      <circle cx="332" cy="120" r="2" className="fill-amber-400/60" />
      <circle cx="96" cy="70" r="2" className="fill-amber-400/60" />

      {/* Stacked papers (back) */}
      <g transform="rotate(-8 170 160)">
        <rect
          x="112"
          y="78"
          width="150"
          height="190"
          rx="12"
          className="fill-card stroke-border"
          strokeWidth="1.5"
        />
        <line x1="136" y1="118" x2="214" y2="118" className="stroke-border" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="136" y1="136" x2="238" y2="136" className="stroke-border" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="136" y1="154" x2="226" y2="154" className="stroke-border" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Front paper */}
      <g transform="rotate(5 230 165)">
        <rect
          x="165"
          y="72"
          width="150"
          height="190"
          rx="12"
          className="fill-card stroke-border"
          strokeWidth="1.5"
        />
        <rect
          x="165"
          y="72"
          width="150"
          height="190"
          rx="12"
          className="fill-background/40"
        />
        {/* Page header bar */}
        <rect x="189" y="100" width="56" height="6" rx="3" className="fill-primary/20" />
        <rect x="189" y="120" width="102" height="4" rx="2" className="fill-muted-foreground/15" />
        <rect x="189" y="132" width="90" height="4" rx="2" className="fill-muted-foreground/15" />
        <rect x="189" y="144" width="96" height="4" rx="2" className="fill-muted-foreground/15" />
        <rect x="189" y="156" width="64" height="4" rx="2" className="fill-muted-foreground/15" />

        {/* Empty state box on paper */}
        <rect
          x="193"
          y="180"
          width="94"
          height="56"
          rx="8"
          className="fill-primary/[0.06] stroke-primary/20"
          strokeWidth="1"
          strokeDasharray="5 4"
        />
        <path
          d="M232 200v10m0 6h.01"
          className="stroke-primary/50"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>

      {/* Magnifying glass */}
      <g transform="translate(58 132)">
        <circle
          cx="54"
          cy="54"
          r="42"
          className="fill-background/80 stroke-primary"
          strokeWidth="5"
        />
        <circle
          cx="54"
          cy="54"
          r="34"
          className="fill-primary/[0.07] stroke-primary/20"
          strokeWidth="1.5"
        />
        {/* Glass glare */}
        <path
          d="M36 42c4-8 12-14 22-15"
          className="stroke-white/70 dark:stroke-white/20"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Handle */}
        <path
          d="M86 86l34 34"
          className="stroke-primary"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M88 88l30 30"
          className="stroke-primary-foreground/30"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Question mark inside */}
        <text
          x="54"
          y="66"
          textAnchor="middle"
          className="fill-primary"
          style={{ fontSize: "38px", fontWeight: 700, fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif" }}
        >
          ?
        </text>
      </g>

      {/* Small floating badge */}
      <g transform="translate(292 58)">
        <rect x="0" y="0" width="64" height="28" rx="14" className="fill-card stroke-border" strokeWidth="1.5" />
        <circle cx="14" cy="14" r="4" className="fill-amber-400" />
        <text
          x="24"
          y="18"
          className="fill-foreground"
          style={{ fontSize: "11px", fontWeight: 600, fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif" }}
        >
          404
        </text>
      </g>

      {/* Sparkles */}
      <path
        d="M318 268l4 8 8 4-8 4-4 8-4-8-8-4 8-4 4-8z"
        className="fill-amber-400/70"
      />
      <path
        d="M86 272l3 6 6 3-6 3-3 6-3-6-6-3 6-3 3-6z"
        className="fill-primary/40"
      />
    </svg>
  );
}

export default function NotFound() {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      {/* Soft background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 left-[-6rem] h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="absolute top-1/3 right-[-4rem] h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
      </div>

      {/* Brand header */}
      <header className="mx-auto flex w-full max-w-6xl items-center px-6 py-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground"
        >
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <BookOpen className="size-5" aria-hidden="true" />
          </span>
          <span>
            Mentor<span className="text-primary">Lagbe</span>
          </span>
        </Link>
      </header>

      {/* Main content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-8 sm:py-12">
        <div className="grid w-full items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Copy */}
          <div className="order-2 max-w-xl lg:order-1">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              Error 404
            </p>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              This page couldn&apos;t be found.
            </h1>

            <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
              The link may be broken, or the page may have been moved. Let&apos;s
              get you back to finding the right mentor.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to home
              </Link>
              <Link
                href="/browse-tuitions"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Search className="size-4" aria-hidden="true" />
                Browse tuitions
              </Link>
            </div>

            {/* Helpful links */}
            <div className="mt-10 border-t border-border pt-8">
              <p className="text-sm font-medium text-foreground">
                Helpful places to go
              </p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {suggestions.map(({ href, icon: Icon, label, description }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm"
                    >
                      <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-sm font-medium text-foreground">
                          {label}
                        </span>
                        <span className="mt-0.5 block text-sm text-muted-foreground">
                          {description}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Illustration */}
          <div className="order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-none">
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute inset-4 -z-10 rounded-full bg-gradient-to-br from-primary/10 via-transparent to-amber-400/10 blur-2xl"
              />
              <NotFoundIllustration />
            </div>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Lost?</span>{" "}
              Even the best students take a wrong turn sometimes.
            </p>
          </div>
        </div>
      </main>

      {/* Footer note */}
      <footer className="mx-auto w-full max-w-6xl px-6 py-6">
        <p className="text-sm text-muted-foreground">
          If you think this is a mistake, head back to the{" "}
          <Link
            href="/"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            homepage
          </Link>{" "}
          or{" "}
          <Link
            href="/browse-tuitions"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            browse available tuitions
          </Link>
          .
        </p>
      </footer>
    </div>
  );
}
