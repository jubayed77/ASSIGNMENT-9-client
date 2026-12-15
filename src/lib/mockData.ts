import type { Role } from "./dashboard";

/**
 * Demo data for the dashboard.
 * Swap this out for real API calls later — the UI does not need to change.
 */

export type MockUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  premium: boolean;
};

export const mockUsers: MockUser[] = [
  {
    id: "user-admin",
    name: "Admin User",
    email: "admin@mentorlagbe.com",
    role: "admin",
    premium: false,
  },
  {
    id: "user-student",
    name: "Rahim Uddin",
    email: "rahim@example.com",
    role: "student",
    premium: true,
  },
  {
    id: "user-mentor",
    name: "Karim Ahmed",
    email: "karim@example.com",
    role: "mentor",
    premium: true,
  },
];

/** The 4 summary cards on the overview page. */
export const overviewStats = [
  { label: "Total Users", value: "1,240" },
  { label: "Mentors", value: "312" },
  { label: "Pending / Approved", value: "9 / 86" },
  { label: "Revenue", value: "$4,350" },
];

export type MockTransaction = {
  id: string;
  userId: string;
  userName: string;
  description: string;
  amount: number;
  status: "completed" | "pending" | "failed";
  date: string;
};

export const mockTransactions: MockTransaction[] = [
  {
    id: "tx-1",
    userId: "user-student",
    userName: "Rahim Uddin",
    description: "Mentorship plan — Monthly",
    amount: 49,
    status: "completed",
    date: "2026-11-24",
  },
  {
    id: "tx-2",
    userId: "user-student",
    userName: "Rahim Uddin",
    description: "Math batch — November",
    amount: 120,
    status: "completed",
    date: "2026-11-12",
  },
  {
    id: "tx-3",
    userId: "user-student",
    userName: "Rahim Uddin",
    description: "Mock test fee",
    amount: 15,
    status: "failed",
    date: "2026-12-03",
  },
  {
    id: "tx-4",
    userId: "user-mentor",
    userName: "Karim Ahmed",
    description: "Payout — Physics batch",
    amount: 320,
    status: "completed",
    date: "2026-11-20",
  },
  {
    id: "tx-5",
    userId: "user-mentor",
    userName: "Karim Ahmed",
    description: "Pro Mentor — Lifetime access",
    amount: 15,
    status: "pending",
    date: "2026-12-01",
  },
];

/** The demo account that belongs to a role (used to pick "my" transactions). */
export function mockUserForRole(role: Role): MockUser {
  return mockUsers.find((user) => user.role === role) ?? mockUsers[0];
}
