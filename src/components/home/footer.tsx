"use client";

import Image from "next/image";
import Link from "next/link";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { BANNER_CONFIG } from "@/lib/banners";
import { authClient } from "@/lib/auth-client";
import { navForRole } from "@/lib/dashboard";

type FooterLink = {
  href: string;
  label: string;
  roles: Array<"guest" | "student" | "mentor" | "admin">;
};

const FOR_YOU_LINKS: FooterLink[] = [
  { href: "/browse-tuitions", label: "Find a Mentor", roles: ["guest", "student"] },
  { href: "/dashboard/saved", label: "Saved Tuitions", roles: ["student"] },
  { href: "/dashboard/mentor/post-tuition", label: "Post a Tuition", roles: ["mentor"] },
  { href: "/dashboard/my-tuitions", label: "My Tuitions", roles: ["mentor"] },
  { href: "/faq", label: "Help & FAQ", roles: ["guest", "student", "mentor", "admin"] },
];

// Dashboard link shown for the logged-in user's own role (guests get none)
const DASHBOARD_LABEL: Record<Exclude<Role, "guest">, string> = {
  student: "Student Dashboard",
  mentor: "Mentor Dashboard",
  admin: "Admin Dashboard",
};

type Role = "guest" | "student" | "mentor" | "admin";

function normalizeRole(role: string | null | undefined): Role {
  const r = (role ?? "").trim().toLowerCase();
  if (r === "student") return "student";
  if (r === "tutor" || r === "mentor") return "mentor";
  if (r === "admin") return "admin";
  return "guest";
}

// Dashboard entry points for the signed-in user. Admins get their whole
// dashboard menu (same list as the sidebar); other roles get a single link.
function dashboardLinksFor(role: Role): FooterLink[] {
  if (role === "guest") return [];

  if (role === "admin") {
    return navForRole("admin").map(({ href, label }) => ({
      href,
      label,
      roles: ["admin"],
    }));
  }

  return [{ href: "/dashboard", label: DASHBOARD_LABEL[role], roles: [role] }];
}

const FooterPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const role = normalizeRole((session?.user as { role?: string | null } | undefined)?.role);
  const forYouLinks = FOR_YOU_LINKS.filter((link) => link.roles.includes(role));
  const dashboardLinks = dashboardLinksFor(role);
  return (
    <footer className="bg-[#0b1120] text-slate-300 py-12 md:py-16">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">

          {/* Column 1: Brand & Tagline */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center bg-transparent" aria-label="MentorLagbe home">
              <Image
                src={BANNER_CONFIG.footerLogo}
                alt="MentorLagbe"
                width={400}
                height={312}
                className="h-30 w-auto bg-transparent object-contain md:h-24"
              />
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed pr-4">
              Find verified mentors and mentorship batches near you or online. Learn smarter, teach better.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-5">Quick Links</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/browse-tuitions" className="hover:text-white transition-colors">Browse Tuitions</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
            </ul>
          </div>

          {/* Column 3: For You */}
          <div>
            <h3 className="text-white font-semibold mb-5">For You</h3>
            <ul className="space-y-3 text-sm">
              {isPending ? (
                // Session still loading — reserve space so links don't flash in
                <li aria-hidden className="h-5 w-28 animate-pulse rounded bg-slate-800" />
              ) : (
                <>
                  {/* Dashboard links for the logged-in user come first */}
                  {dashboardLinks.map((link) => (
                    <li key={`${link.href}-${link.label}`}>
                      <Link href={link.href} className="hover:text-white transition-colors">
                        {link.label}
                      </Link>
                    </li>
                  ))}

                  {forYouLinks.map((link) => (
                    <li key={`${link.href}-${link.label}`}>
                      <Link href={link.href} className="hover:text-white transition-colors">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </>
              )}
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h3 className="text-white font-semibold mb-5">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-slate-400">hello@mentorlagbe.com</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-slate-400">+880 1700-000000</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-slate-400">House 12, Road 5, Dhanmondi, Dhaka</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-slate-400">Sat-Thu, 9am - 8pm</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">

          {/* Copyright & Legal Links */}
          <div className="flex flex-col md:flex-row items-center gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} MentorLagbe. All rights reserved.</p>
            <div className="hidden md:block w-px h-3 bg-slate-700"></div>
            <div className="flex gap-4">
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
              <Link href="/cookies" className="hover:text-white transition-colors">Cookies</Link>
            </div>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-3">
            {/* X (Twitter) - Custom SVG for new logo */}
            <Link href="#" aria-label="X (Twitter)" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </Link>

            {/* Facebook */}
            <Link href="#" aria-label="Facebook" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </Link>

            {/* LinkedIn */}
            <Link href="#" aria-label="LinkedIn" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </Link>

            {/* YouTube */}
            <Link href="#" aria-label="YouTube" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterPage;