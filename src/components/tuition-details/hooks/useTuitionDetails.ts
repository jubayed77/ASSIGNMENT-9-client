"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchTuitionDetails } from "@/lib/action";
import { ApiError } from "@/lib/api";
import type { LoadState, Tuition } from "@/types/tuition";

export type { LoadState, Tuition };

// Loads a single tuition post by id and exposes loading/error/retry state.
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
        const doc = await fetchTuitionDetails(tuitionId, controller.signal);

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

        if (error instanceof ApiError && error.status === 404) {
          setTuition(null);
          setState("not-found");
          return;
        }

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
