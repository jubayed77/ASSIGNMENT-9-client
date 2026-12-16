import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
// Type-only import: `auth` is never imported at runtime here, so the
// server-side Mongo client never ends up in the browser bundle.
import type { auth } from "./auth";

export const authClient = createAuthClient({

  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
  session: {

    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60

    }
  },

});
