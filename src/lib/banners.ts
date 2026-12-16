/**
 * Central banner/logo config.
 *
 * Files inside /public are not dynamically listable in production, so every
 * image path is declared here explicitly. Add or remove filenames in one place.
 *
 * Folder naming note:
 * - The actual folders on disk are kebab-case and URL-safe: student-banner,
 *   mentor-banner, admin-banner, footer-logo, logo, new-visitoer.
 * - Kebab-case is the required convention — folders with spaces
 *   ("student banner", "mentor banner", "banner logo", "footer logo")
 *   break in URLs and have been renamed.
 * - If you rename folders, only update the BASE_* constants below.
 *
 * Paths may contain spaces/parentheses (e.g. Gemini exports). `publicPath(...)`
 * encodes each segment with encodeURIComponent so Next/Image and the browser
 * resolve them safely.
 */

function publicPath(...segments: string[]): string {
  return "/" + segments.map((segment) => encodeURIComponent(segment)).join("/");
}

// Folder bases (relative to /public). Change these if you rename folders.
const BASE_NEW_VISITOR = "new-visitoer"; // NOTE: folder name is misspelled on disk; rename to "newvisitor" when convenient.
const BASE_ADMIN = "admin-banner";
const BASE_STUDENT = "student-banner";
const BASE_MENTOR = "mentor-banner";
const BASE_NAVBAR_LOGO = "logo";
const BASE_FOOTER_LOGO = "footer-logo";

export type BannerRole = "guest" | "admin" | "student" | "mentor";

export type BannerConfig = {
  /** Banner(s) shown when the user is NOT logged in (logged-out / new visitor). */
  newVisitor: readonly string[];
  /** Banner(s) shown when a logged-in user has role === 'admin'. */
  admin: readonly string[];
  /** Banner(s) shown in a carousel when role === 'student'. */
  student: readonly string[];
  /** Banner(s) shown in a carousel when role === 'mentor'. */
  mentor: readonly string[];
  /** Logo image shown in the Navbar. */
  navbarLogo: string;
  /** Logo image shown in the Footer. */
  footerLogo: string;
};

export const BANNER_CONFIG = {
  newVisitor: [
    publicPath(BASE_NEW_VISITOR, "Gemini_Generated_Image_z3as9yz3as9yz3as.jpeg"),
  ],
  admin: [publicPath(BASE_ADMIN, "Gemini_Generated_Image_bxcg1mbxcg1mbxcg.jpeg")],
  student: [
    publicPath(BASE_STUDENT, "Gemini_Generated_Image_z26ok1z26ok1z26o.jpeg"),
    publicPath(BASE_STUDENT, "Gemini_Generated_Image_z26ok1z26ok1z26o (1).jpeg"),
    publicPath(BASE_STUDENT, "Gemini_Generated_Image_z26ok1z26ok1z26o (2).jpeg"),
    publicPath(BASE_STUDENT, "Gemini_Generated_Image_z26ok1z26ok1z26o (3).jpeg"),
  ],
  mentor: [
    publicPath(BASE_MENTOR, "Gemini_Generated_Image_y7hedsy7hedsy7he.jpeg"),
    publicPath(BASE_MENTOR, "Gemini_Generated_Image_y7hedsy7hedsy7he (1).jpeg"),
    publicPath(BASE_MENTOR, "Gemini_Generated_Image_y7hedsy7hedsy7he (2).jpeg"),
    publicPath(BASE_MENTOR, "Gemini_Generated_Image_y7hedsy7hedsy7he (3).jpeg"),
  ],
  navbarLogo: publicPath(BASE_NAVBAR_LOGO, "Gemini_Generated_Image_jtzpyvjtzpyvjtzp.png"),
  footerLogo: publicPath(BASE_FOOTER_LOGO, "footer-logo-transparent.png"),
} as const satisfies BannerConfig;

/** Resolve the banner image list for a session role (null/undefined = guest). */
export function getBannersForRole(role: string | null | undefined): readonly string[] {
  const normalized = (role ?? "").trim().toLowerCase();

  if (!normalized) return BANNER_CONFIG.newVisitor;
  if (normalized === "admin") return BANNER_CONFIG.admin;
  if (normalized === "student") return BANNER_CONFIG.student;
  if (normalized === "mentor") return BANNER_CONFIG.mentor;

  // Unknown role: fall back safely to the new-visitor banner.
  return BANNER_CONFIG.newVisitor;
}
