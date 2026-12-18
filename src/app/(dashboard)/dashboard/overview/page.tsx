import {
  AdminOverview,
  MentorOverview,
  OverviewSkeleton,
  StudentOverview,
  type OverviewUser,
} from "@/components/dashboard/overview";
import { getUserSession } from "@/lib/server";
import { normalizeRole } from "@/lib/dashboard";

export default async function OverviewPage() {
  // Server-side session read. getUserSession() returns null on auth/db errors.
  const session = await getUserSession();

  if (!session?.user) {
    return <OverviewSkeleton />;
  }

  const user = session.user as {
    id?: string;
    name?: string | null;
    email?: string | null;
    role?: string | null;
    premium?: boolean | null;
  };

  const role = normalizeRole(user.role);

  // Safe fallbacks prevent SSR crashes from missing user fields.
  const overviewUser: OverviewUser = {
    id: typeof user.id === "string" ? user.id : "",
    name:
      typeof user.name === "string" && user.name.trim() ? user.name : "User",
    email: typeof user.email === "string" ? user.email : "",
    premium: user.premium === true,
  };

  if (role === "admin") return <AdminOverview />;
  if (role === "mentor") return <MentorOverview user={overviewUser} />;
  return <StudentOverview user={overviewUser} />;
}
