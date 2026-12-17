import { authClient } from "./auth-client";

let cachedToken: string | null = null;
let pendingToken: Promise<string | null> | null = null;

// Returns true when a JWT is missing, malformed, or within 30s of expiry.
function isTokenExpired(token: string): boolean {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as { exp?: number };
    if (typeof payload.exp !== "number") return false;
    return payload.exp * 1000 <= Date.now() + 30_000;
  } catch {
    return true;
  }
}

// Clears the cached client JWT so the next call fetches a fresh token.
export function clearTokenCache() {
  cachedToken = null;
  pendingToken = null;
}

// Returns the current Better Auth JWT for API requests, or null if unavailable.
export async function getTokenFromClient(): Promise<string | null> {
  if (typeof window === "undefined") return null;

  if (cachedToken && !isTokenExpired(cachedToken)) {
    return cachedToken;
  }
  cachedToken = null;

  if (!pendingToken) {
    pendingToken = (async () => {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
          console.warn(
            "[auth] getTokenFromClient: no token available. Make sure the user is signed in and the better-auth jwt plugin is enabled.",
            error?.message ?? error ?? "Empty token response"
          );
          cachedToken = null;
          return null;
        }

        if (isTokenExpired(data.token)) {
          console.warn("[auth] getTokenFromClient: received an expired token.");
          cachedToken = null;
          return null;
        }

        cachedToken = data.token;
        return cachedToken;
      } catch (error) {
        console.warn(
          "[auth] getTokenFromClient failed:",
          error instanceof Error ? error.message : error
        );
        cachedToken = null;
        return null;
      } finally {
        pendingToken = null;
      }
    })();
  }

  return pendingToken;
}

export default getTokenFromClient;
