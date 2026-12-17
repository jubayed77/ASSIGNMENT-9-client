import { FullPageSpinner } from "@/components/LoadingSpinner";

// Route-level loading UI (Next.js App Router).
// Shown automatically while this route segment is loading.
export default function Loading() {
  return <FullPageSpinner label="Loading tuitions..." />;
}
