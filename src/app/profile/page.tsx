import { redirect } from "next/navigation";

// The profile page now lives inside the dashboard.
export default function ProfilePage() {
  redirect("/dashboard/profile");
}
