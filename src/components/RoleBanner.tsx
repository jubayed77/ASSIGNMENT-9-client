"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { BANNER_CONFIG, getBannersForRole } from "@/lib/banners";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

type RoleBannerProps = {
  /** Extra classes for the outer frame (height/width/rounding overrides). */
  className?: string;
  /**
   * Accessible label for the banner region. Defaults to a role-aware label.
   */
  ariaLabel?: string;
};

const FRAME_CLASS =
  "relative w-full overflow-hidden rounded-2xl h-[300px] md:h-[420px]";

/**
 * Picks a human-friendly alt prefix from the active role.
 */
function roleLabel(role: string | null | undefined): string {
  const normalized = (role ?? "").trim().toLowerCase();
  if (normalized === "admin") return "Admin";
  if (normalized === "student") return "Student";
  if (normalized === "tutor" || normalized === "mentor") return "Mentor";
  return "MentorLagbe";
}

type BannerCta = { label: string; href: string };

function getBannerCta(role: string | null | undefined): BannerCta {
  const normalized = (role ?? "").trim().toLowerCase();
  if (normalized === "admin") return { label: "Go to Dashboard", href: "/dashboard" };
  if (normalized === "tutor" || normalized === "mentor") {
    return { label: "Post Tuition", href: "/dashboard/mentor/post-tuition" };
  }
  // student + guest (not logged in)
  return { label: "Find Tuitions", href: "/browse-tuitions" };
}

function BannerCtaButton({ cta }: { cta: BannerCta }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end p-5 sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
      <Link
        href={cta.href}
        className="pointer-events-auto relative inline-flex h-11 items-center gap-2 rounded-full bg-amber-400 px-6 text-sm font-semibold text-slate-900 shadow-lg transition hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
      >
        {cta.label}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

/**
 * Role-based hero banner.
 *
 * - Not logged in  -> BANNER_CONFIG.newVisitor
 * - role=admin     -> BANNER_CONFIG.admin
 * - role=student   -> BANNER_CONFIG.student
 * - role=tutor     -> BANNER_CONFIG.mentor
 *
 * Single image  -> static next/image.
 * Multiple      -> Shadcn Carousel (auto-slide 4s, pause on hover, loop, dots).
 */
export function RoleBanner({ className, ariaLabel }: RoleBannerProps) {
  const { data: session, isPending } = authClient.useSession();
  const role = (session?.user as { role?: string | null } | undefined)?.role;
  const label = roleLabel(role);
  const cta = getBannerCta(role);

  const [api, setApi] = React.useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const [slideCount, setSlideCount] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);

  // Resolve the image list for the current role. Fall back to newVisitor so the
  // banner never crashes on an empty/misconfigured array.
  const resolved = getBannersForRole(role);
  const images: readonly string[] =
    resolved.length > 0 ? resolved : BANNER_CONFIG.newVisitor;

  // Track the active slide + total count for the pagination dots.
  React.useEffect(() => {
    if (!api) return;

    const onSelect = () => {
      setCurrentSlide(api.selectedScrollSnap());
      setSlideCount(api.scrollSnapList().length);
    };

    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);

    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  // Auto-slide every 4 seconds. Pauses on hover and respects reduced motion.
  React.useEffect(() => {
    if (!api || isPaused || images.length <= 1) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timerId = window.setInterval(() => {
      api.scrollNext();
    }, 4000);

    return () => window.clearInterval(timerId);
  }, [api, isPaused, images.length]);

  // Loading state: skeleton with the same dimensions to avoid layout shift.
  if (isPending) {
    return (
      <Skeleton
        aria-label="Loading banner"
        className={cn(FRAME_CLASS, "rounded-2xl", className)}
      />
    );
  }

  // Nothing to render (should not happen because of the newVisitor fallback).
  if (images.length === 0) return null;

  // Single image — no carousel chrome needed.
  if (images.length === 1) {
    return (
      <div
        className={cn(FRAME_CLASS, className)}
        aria-label={ariaLabel ?? `${label} banner`}
        role="img"
      >
        <Image
          src={images[0]}
          alt={`${label} banner`}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 1280px"
          className="object-cover"
        />
        <BannerCtaButton cta={cta} />
      </div>
    );
  }

  // Multiple images — carousel with autoplay, arrows, and dots.
  return (
    <Carousel
      opts={{ loop: true }}
      setApi={setApi}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={cn(FRAME_CLASS, className)}
      aria-label={ariaLabel ?? `${label} banner carousel`}
    >
      <CarouselContent className="ml-0 h-full">
        {images.map((src, index) => (
          <CarouselItem key={src} className="pl-0">
            <div className="relative h-[300px] w-full md:h-[420px]">
              <Image
                src={src}
                alt={`${label} banner slide ${index + 1}`}
                fill
                priority={index === 0}
                sizes="(max-width: 768px) 100vw, 1280px"
                className="object-cover"
              />
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      {/* Prev / Next arrows */}
      <CarouselPrevious className="left-3 z-10 border-white/40 bg-black/25 text-white hover:bg-black/45 hover:text-white md:left-4" />
      <CarouselNext className="right-3 z-10 border-white/40 bg-black/25 text-white hover:bg-black/45 hover:text-white md:right-4" />

      {/* Pagination dots */}
      <div className="pointer-events-none absolute inset-x-0 bottom-16 z-10 flex items-center justify-center gap-2 sm:bottom-5">
        {Array.from({ length: slideCount }).map((_, index) => {
          const isActive = index === currentSlide;
          return (
            <button
              key={index}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={isActive ? "true" : undefined}
              onClick={() => api?.scrollTo(index)}
              className={cn(
                "pointer-events-auto h-2.5 rounded-full transition-all duration-200",
                isActive ? "w-7 bg-white" : "w-2.5 bg-white/55 hover:bg-white/80"
              )}
            />
          );
        })}
      </div>

      <BannerCtaButton cta={cta} />
    </Carousel>
  );
}

export default RoleBanner;
