import type { LucideIcon } from "lucide-react";
import {
  BookMarked,
  BookOpen,
  Bookmark,
  CreditCard,
  FileText,
  Home as HomeIcon,
  LayoutDashboard,
  Settings,
  SquarePlus,
  UserCheck,
  Users,
} from "lucide-react";

/** The three dashboards. `user` is stored in the DB as `student`. */
export type Role = "admin" | "student" | "mentor";

/** The DB stores `student` / `mentor` (legacy accounts may still use the old role value). */
export function normalizeRole(role: unknown): Role {
  if (role === "admin") return "admin";
  if (role === "mentor") return "mentor";
  return "student";
}

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
};

/** One list, filtered per role — order below is the order each role sees. */
export const navItems: NavItem[] = [
  {
    href: "/dashboard/overview",
    label: "Overview",
    icon: LayoutDashboard,
    roles: ["admin", "student", "mentor"],
  },
  {
    href: "/dashboard/users",
    label: "Users",
    icon: Users,
    roles: ["admin"],
  },
  {
    href: "/dashboard/tuitions",
    label: "Tuitions",
    icon: BookOpen,
    roles: ["admin"],
  },
  {
    href: "/dashboard/applications",
    label: "My Applications",
    icon: FileText,
    roles: ["student"],
  },
  {
    href: "/dashboard/saved",
    label: "Saved Tuitions",
    icon: Bookmark,
    roles: ["student"],
  },
  {
    href: "/dashboard/mentor/post-tuition",
    label: "Post Tuition",
    icon: SquarePlus,
    roles: ["mentor"],
  },
  {
    href: "/dashboard/my-tuitions",
    label: "My Tuitions",
    icon: BookMarked,
    roles: ["mentor"],
  },
  {
    href: "/dashboard/applicants",
    label: "Applicants",
    icon: UserCheck,
    roles: ["mentor"],
  },
  {
    href: "/dashboard/transactions",
    label: "Transactions",
    icon: CreditCard,
    roles: ["admin", "student", "mentor"],
  },
  {
    href: "/dashboard/profile",
    label: "Update Profile",
    icon: Settings,
    roles: ["admin", "student", "mentor"],
  },
];

/** Link back to the public site home page. Sidebar only — not part of `navItems`. */
const HOME_NAV_ITEM: NavItem = {
  href: "/",
  label: "Home",
  icon: HomeIcon,
  roles: ["admin", "student", "mentor"],
};

/** Nav items the given role is allowed to open. */
export function navForRole(role: Role): NavItem[] {
  return navItems.filter((item) => item.roles.includes(role));
}

/** Sidebar menu: "Home" (site) first, then that role's dashboard pages. */
export function sidebarForRole(role: Role): NavItem[] {
  return [HOME_NAV_ITEM, ...navForRole(role)];
}

/** Label shown in the UI for each role. */
export function roleLabel(role: Role): string {
  if (role === "admin") return "Admin";
  if (role === "mentor") return "Mentor";
  return "Student";
}

/** Every role lands on the overview — it renders that role's own dashboard. */
export function defaultDashboardPath(): string {
  return "/dashboard/overview";
}
