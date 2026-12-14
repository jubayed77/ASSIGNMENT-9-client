"use client";

import {
  AdminOverview,
  MentorOverview,
  OverviewSkeleton,
  StudentOverview,
  type OverviewUser,
} from "@/components/dashboard/overview";
import { authClient } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/dashboard";

export default function OverviewPage() {
  const { data: session, isPending } = authClient.useSession();

  // The dashboard layout handles redirecting signed-out visitors; show the
  // skeleton until the session is ready so no wrong-role view flashes.
  if (isPending || !session?.user) {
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
