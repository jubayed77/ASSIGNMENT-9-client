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
  const session = await getUserSession();

  if (!session?.user) {
    return <OverviewSkeleton />;
  }

  const user = session.user;
  const role = normalizeRole(user.role);
  const overviewUser: OverviewUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    premium: user.premium === true,
  };

  if (role === "admin") return <AdminOverview />;
  if (role === "mentor") return <MentorOverview user={overviewUser} />;
  return <StudentOverview user={overviewUser} />;
}
