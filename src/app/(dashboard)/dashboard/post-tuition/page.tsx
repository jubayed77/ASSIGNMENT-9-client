import { redirect } from "next/navigation";

/**
 * Legacy route — the real "Post a Tuition" page lives under the tutor
 * dashboard so it matches the mentor navigation and role guard.
 */
export default function PostTuitionPage() {
  redirect("/dashboard/tutor/post-tuition");
}
