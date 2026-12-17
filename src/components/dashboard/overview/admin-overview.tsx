"use client";

import { OverviewContent } from "./overview-shell";
import { useAdminOverview } from "./use-overview";

export function AdminOverview() {
  const { stats, loading, error, reload } = useAdminOverview();

  return (
    <OverviewContent
      title="Platform Overview"
      stats={stats}
      loading={loading}
      error={error}
      onRetry={reload}
    />
  );
}
