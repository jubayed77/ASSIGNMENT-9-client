"use client";

import { useEffect, useState } from "react";

import { fetchApplications } from "@/lib/action";

export function useApplicationStatus(opts: {
  tuitionId: string;
  enabled: boolean;
  studentEmail?: string | null;
  studentId?: string | null;
}) {
  const { tuitionId, enabled, studentEmail, studentId } = opts;
  const [existingApplicationStatus, setExistingApplicationStatus] = useState<string | null>(null);
  const [checkingApplication, setCheckingApplication] = useState(false);

  useEffect(() => {
    if (!enabled || !tuitionId) {
      setExistingApplicationStatus(null);
      return;
    }

    const email = (studentEmail ?? "").trim();
    const id = (studentId ?? "").trim();
    if (!email && !id) {
      setExistingApplicationStatus(null);
      return;
    }

    const controller = new AbortController();

    async function checkExistingApplication() {
      setCheckingApplication(true);
      try {
        const params: Record<string, string> = {};
        if (email) params.studentEmail = email;
        if (id) params.studentId = id;

        const list = await fetchApplications(params, controller.signal);
        if (controller.signal.aborted) return;

        const existing = Array.isArray(list)
          ? (list as Array<{ tuitionId?: string; status?: string }>).find(
              (app) => String(app?.tuitionId ?? "") === tuitionId
            )
          : undefined;

        setExistingApplicationStatus(
          existing ? String(existing.status ?? "pending").toLowerCase() : null
        );
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setExistingApplicationStatus(null);
      } finally {
        if (!controller.signal.aborted) {
          setCheckingApplication(false);
        }
      }
    }

    void checkExistingApplication();
    return () => controller.abort();
  }, [tuitionId, enabled, studentEmail, studentId]);

  return { existingApplicationStatus, checkingApplication, setExistingApplicationStatus };
}

export default useApplicationStatus;
