import { FullPageSpinner } from "@/components/LoadingSpinner";

// Route-level loading UI for /bookmarks.
export default function Loading() {
  return <FullPageSpinner label="Loading bookmarks..." />;
}
