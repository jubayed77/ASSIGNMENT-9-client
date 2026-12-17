"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchTuitionDetails } from "@/lib/action";

export type Tuition = {
  _id?: string;
  id?: string;
  title?: string;
  subject?: string;
  classLevel?: string;
  mode?: string;
  tuitionType?: string;
  location?: string;
  maxStudents?: number | null;
  monthlyFee?: number | null;
  daysPerWeek?: number | null;
  classDays?: string[];
  startTime?: string;
  endTime?: string;
  description?: string;
  bannerImage?: string;
  mentorName?: string;
  mentorEmail?: string;
  mentorId?: string;
  approvalStatus?: string;
  isActive?: boolean;
  createdAt?: string;
};

export type LoadState = "loading" | "success" | "error" | "not-found";

export function useTuitionDetails(tuitionId: string) {
  const [tuition, setTuition] = useState<Tuition | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const retry = useCallback(() => {
    setErrorMessage(null);
    setState("loading");
    setReloadToken((v) => v + 1);
  }, []);

  useEffect(() => {
    if (!tuitionId) return;

    const controller = new AbortController();

    async function loadTuition() {
      setState("loading");
      try {
        const res = await fetchTuitionDetails(tuitionId, controller.signal);

        if (controller.signal.aborted) return;

        if (res.status === 404) {
          setTuition(null);
          setState("not-found");
          return;
        }

        if (!res.ok) {
          let message = "Something went wrong. Please try again.";
          try {
            const err = (await res.json()) as { message?: string; msg?: string };
            message = err?.message || err?.msg || message;
          } catch {
            // ignore
          }
          setErrorMessage(message);
          setState("error");
          return;
        }

        const doc = (await res.json()) as Tuition;

        if (controller.signal.aborted) return;

        if (!doc || (!doc._id && !doc.id)) {
          setTuition(null);
          setState("not-found");
          return;
        }

        setTuition(doc);
        setState("success");
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        const message =
          error instanceof Error && error.message
            ? error.message
            : "Something went wrong. Please try again.";
        setErrorMessage(message);
        setState("error");
      }
    }

    void loadTuition();

    return () => controller.abort();
  }, [tuitionId, reloadToken]);

  return { tuition, state, errorMessage, retry };
}

export default useTuitionDetails;
