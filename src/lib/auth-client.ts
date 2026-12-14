import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
// Type-only import: `auth` is never imported at runtime here, so the
// server-side Mongo client never ends up in the browser bundle.
import type { auth } from "./auth";

export const authClient = createAuthClient({
  // Same-domain app: better-auth defaults to the current origin.
  // Set NEXT_PUBLIC_BETTER_AUTH_URL here only if the auth server is on a different domain.
  // Exposes the server's `user.additionalFields` (role, premium) types
  // on the client, so signUp.email({ role }) type-checks.
  plugins: [inferAdditionalFields<typeof auth>()],
});
