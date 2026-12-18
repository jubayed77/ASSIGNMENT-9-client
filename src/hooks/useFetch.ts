"use client";

import { useCallback, useEffect, useState } from "react";
import { buildApiUrl, buildAuthHeaders, clearAuthStorage } from "@/lib/api";

type UseFetchOptions = {
  /** Bearer token for protected endpoints. When set, adds Authorization header. */
  token?: string;
  /** Set false to skip the request (useful when token is not ready yet). Default: true. */
  enabled?: boolean;
};

type UseFetchResult<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
  /** Re-run the request manually (e.g. Retry button). */
  refetch: () => void;
};

type BackendErrorBody = {
  success?: boolean;
  message?: string;
  msg?: string;
  error?: string;
};

function readErrorMessage(body: unknown, status: number): string {
  if (body && typeof body === "object" && !Array.isArray(body)) {
    const b = body as BackendErrorBody;
    if (typeof b.message === "string" && b.message) return b.message;
    if (typeof b.msg === "string" && b.msg) return b.msg;
    if (typeof b.error === "string" && b.error) return b.error;
  }
  if (typeof body === "string" && body.trim()) return body;
  return `Request failed (${status})`;
}

/**
 * Typed data-fetch hook for backend REST endpoints.
 *
 * - Attaches `Authorization: Bearer <token>` when `token` is provided.
 * - Aborts the in-flight request on unmount or when url/token changes.
 * - Surfaces backend `{ success, message }` errors as `error`.
 *
 * Note: `loading` is derived (no sync setState in effects) to satisfy strict lint rules.
 */
export function useFetch<T>(url: string, options: UseFetchOptions = {}): UseFetchResult<T> {
  const { token, enabled = true } = options;

  const [data, setData] = useState<T | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const requestKey = `${url}::${token ?? ""}::${reloadTick}::${enabled ? "1" : "0"}`;
  const loading = enabled && loadedKey !== requestKey && errorKey !== requestKey;
  const error = errorKey === requestKey ? errorMessage : null;

  const refetch = useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();

    void (async () => {
      try {
        if (token) {
          console.log("[auth] token length:", token.length);
          if (token.length > 6000) {
            console.warn("[auth] Token too large — clearing and forcing re-login");
            await clearAuthStorage();
            if (typeof window !== "undefined") {
              window.location.href = "/login";
            }
            throw new Error("TOKEN_TOO_LARGE");
          }
        }

        const res = await fetch(buildApiUrl(url), {
          method: "GET",
          headers: buildAuthHeaders(token),
          signal: controller.signal,
          cache: "no-store",
        });

        // 431/494 = request headers too large (edge rejects before Express/CORS runs).
        if (res.status === 431 || res.status === 494) {
          console.warn("[API] 431/494 detected — clearing token and redirecting to login");
          await clearAuthStorage();
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }
          throw new Error("Session header too large. Please log in again.");
        }

        const text = await res.text();
        let body: unknown = null;
        if (text) {
          try {
            body = JSON.parse(text);
          } catch {
            body = text;
          }
        }

        if (!res.ok) {
          throw new Error(readErrorMessage(body, res.status));
        }

        if (controller.signal.aborted) return;
        setData(body as T);
        setLoadedKey(requestKey);
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;

        setData(null);
        setErrorMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
        setErrorKey(requestKey);
      }
    })();

    return () => {
      controller.abort();
    };
    // requestKey is derived from these values; include the primitives to satisfy lint.
  }, [url, enabled, reloadTick, token, requestKey]);

  return { data, loading, error, refetch };
}

export default useFetch;

