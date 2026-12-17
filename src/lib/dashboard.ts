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

export type Role = "admin" | "student" | "mentor";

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

const HOME_NAV_ITEM: NavItem = {
  href: "/",
  label: "Home",
  icon: HomeIcon,
  roles: ["admin", "student", "mentor"],
};

export function navForRole(role: Role): NavItem[] {
  return navItems.filter((item) => item.roles.includes(role));
}

export function sidebarForRole(role: Role): NavItem[] {
  return [HOME_NAV_ITEM, ...navForRole(role)];
}

export function roleLabel(role: Role): string {
  if (role === "admin") return "Admin";
  if (role === "mentor") return "Mentor";
  return "Student";
}

export function defaultDashboardPath(): string {
  return "/dashboard/overview";
}
