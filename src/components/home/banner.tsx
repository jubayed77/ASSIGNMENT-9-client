"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

type BannerSlide = {
  badge: string;
  title: string;
  highlight: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
};

/**
 * Each slide carries a different English statement — some motivate
 * students, others motivate teachers.
 */
const bannerSlides: BannerSlide[] = [
  {
    badge: "Verified Tutors",
    title: "Find Your Ideal Tutor or Mentorship Batch Today",
    highlight: "Tutor",
    description: "Learn from the best, grow your skills, and achieve your goals.",
    primaryCta: { label: "Browse Tutors", href: "/browse-tuitions" },
    secondaryCta: { label: "Become a Tutor", href: "/signup" },
  },
  {
    badge: "For Students",
    title: "Turn Your Curiosity into Mastery One Class at a Time",
    highlight: "Mastery",
    description:
      "Stay consistent, ask questions, and grow a little better every single day.",
    primaryCta: { label: "Start Learning", href: "/browse-tuitions" },
    secondaryCta: { label: "How It Works", href: "/how-it-works" },
  },
  {
    badge: "For Teachers",
    title: "Teach, Inspire, and Shape Bright Futures",
    highlight: "Inspire",
    description:
      "Share your knowledge, reach students everywhere, and earn while you grow.",
    primaryCta: { label: "Start Teaching", href: "/signup" },
    secondaryCta: { label: "View Pricing", href: "/pricing" },
  },
  {
    badge: "Mentorship Made Easy",
    title: "Every Great Achievement Starts with a Great Mentor",
    highlight: "Great Mentor",
    description:
      "Join thousands of learners and mentors growing together on MentorLagbe.",
    primaryCta: { label: "Get Started", href: "/signup" },
    secondaryCta: { label: "Browse Tuitions", href: "/browse-tuitions" },
  },
];

const headingClassName =
  "max-w-2xl text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl";

const arrowButtonClassName = cn(
  "inset-y-auto top-1/2 my-auto hidden size-10 -translate-y-1/2 rounded-full",
  "border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white",
  "dark:border-white/30 dark:bg-white/10",
  "md:inline-flex"
);

function HighlightedTitle({ title, highlight }: { title: string; highlight: string }) {
  const index = title.indexOf(highlight);

  if (index === -1) {
    return <>{title}</>;
  }

  return (
    <>
      {title.slice(0, index)}
      <span className="text-amber-400">
        {title.slice(index, index + highlight.length)}
      </span>
      {title.slice(index + highlight.length)}
    </>
  );
}

export function Banner() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [api, setApi] = React.useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);

  React.useEffect(() => {
    if (!api) return;

    const onSelect = () => setCurrentSlide(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);

    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  // Autoplay — pauses on hover and respects reduced-motion preferences.
  React.useEffect(() => {
    if (!api || isPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timerId = window.setInterval(() => api.scrollNext(), 5000);
    return () => window.clearInterval(timerId);
  }, [api, isPaused]);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 md:py-12">
      <Carousel
        opts={{ loop: true }}
        setApi={setApi}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-700"
      >
        {/* Decorative circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-24 size-96 rounded-full bg-white/5"
        />

        <CarouselContent>
          {isPending ? (
            <CarouselItem>
              <div className="relative flex min-h-[420px] flex-col justify-center gap-5 px-6 py-12 sm:px-10 md:min-h-[480px] md:px-24 md:py-16">
                <Skeleton className="h-8 w-40 rounded-full bg-white/20" />
                <Skeleton className="h-12 w-full max-w-xl rounded-lg bg-white/20" />
                <Skeleton className="h-4 w-full max-w-lg rounded bg-white/20" />
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  <Skeleton className="h-11 w-40 rounded-full bg-white/20" />
                  <Skeleton className="h-11 w-40 rounded-full bg-white/20" />
                </div>
              </div>
            </CarouselItem>
          ) : user ? (
            <CarouselItem>
              <div className="relative flex min-h-[420px] flex-col justify-center gap-5 px-6 py-12 sm:px-10 md:min-h-[480px] md:px-24 md:py-16">
                <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium text-white">
                  <span className="size-2 rounded-full bg-amber-400" />
                  Welcome back
                </div>
                <h1 className={headingClassName}>
                  Welcome back,{" "}
                  <span className="text-amber-400">{user.name || "there"}</span>!
                </h1>
                <p className="max-w-xl text-sm leading-relaxed text-white/80 sm:text-base md:text-lg">
                  Continue your learning journey or manage your mentorship from your dashboard.
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href="/dashboard"
                    className={buttonVariants({
                      className:
                        "h-11 rounded-full bg-amber-400 px-7 font-semibold text-black hover:bg-amber-500",
                    })}
                  >
                    Go to Dashboard
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </div>
              </div>
            </CarouselItem>
          ) : (
            <CarouselItem>
              <div className="relative flex min-h-[420px] flex-col justify-center gap-5 px-6 py-12 sm:px-10 md:min-h-[480px] md:px-24 md:py-16">
                <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium text-white">
                  <span className="size-2 rounded-full bg-amber-400" />
                  Get started on MentorLagbe
                </div>
                <h1 className={headingClassName}>
                  Learn smarter with the right{" "}
                  <span className="text-amber-400">mentor</span> by your side
                </h1>
                <p className="max-w-xl text-sm leading-relaxed text-white/80 sm:text-base md:text-lg">
                  Join as a student to find tutors and batches, or become a tutor to share your knowledge and earn.
                </p>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  <Link
                    href="/signup?role=mentor"
                    className={buttonVariants({
                      className:
                        "h-11 w-full rounded-full bg-amber-400 px-7 font-semibold text-black hover:bg-amber-500 sm:w-auto",
                    })}
                  >
                    Become a Tutor
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                  <Link
                    href="/signup?role=student"
                    className={buttonVariants({
                      variant: "outline",
                      className:
                        "h-11 w-full rounded-full border-white bg-transparent px-7 font-semibold text-white hover:bg-white/10 hover:text-white dark:border-white dark:bg-transparent dark:hover:bg-white/10 sm:w-auto",
                    })}
                  >
                    Become a Student
                  </Link>
                </div>
              </div>
            </CarouselItem>
          )}
        </CarouselContent>

        {/* Navigation arrows + dots only when showing slides carousel (not needed for single states, but keep simple) */}
        {!isPending && !user && (
          <>
            <CarouselPrevious className={arrowButtonClassName} />
            <CarouselNext className={arrowButtonClassName} />
            <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
              {bannerSlides.map((slide, index) => (
                <button
                  key={slide.title}
                  type="button"
                  aria-label={`Go to slide ${index + 1}`}
                  onClick={() => api?.scrollTo(index)}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    currentSlide === index
                      ? "w-6 bg-amber-400"
                      : "w-2 bg-white/40 hover:bg-white/70"
                  )}
                />
              ))}
            </div>
          </>
        )}
      </Carousel>
    </section>
  );
}

export default Banner;
