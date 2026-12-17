function publicPath(...segments: string[]): string {
  return "/" + segments.map((segment) => encodeURIComponent(segment)).join("/");
}

const BASE_NEW_VISITOR = "new-visitoer"; // folder name on disk
const BASE_ADMIN = "admin-banner";
const BASE_STUDENT = "student-banner";
const BASE_MENTOR = "mentor-banner";
const BASE_NAVBAR_LOGO = "logo";
const BASE_FOOTER_LOGO = "footer-logo";

export type BannerRole = "guest" | "admin" | "student" | "mentor";

export type BannerConfig = {
  newVisitor: readonly string[];
  admin: readonly string[];
  student: readonly string[];
  mentor: readonly string[];
  navbarLogo: string;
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

export function getBannersForRole(role: string | null | undefined): readonly string[] {
  const normalized = (role ?? "").trim().toLowerCase();

  if (!normalized) return BANNER_CONFIG.newVisitor;
  if (normalized === "admin") return BANNER_CONFIG.admin;
  if (normalized === "student") return BANNER_CONFIG.student;
  if (normalized === "mentor") return BANNER_CONFIG.mentor;

  return BANNER_CONFIG.newVisitor;
}
