import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import type { auth } from "./auth";

// Use NEXT_PUBLIC_* on the client. In browser, fall back to current origin
// so production (Vercel) works even if env is missing at build time.
const baseURL = (
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000")
).replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL,
  // jwtClient enables authClient.token()/jwks; inferAdditionalFields exposes role/plan/premium.
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
  // cookieCache বন্ধ রাখা হয়েছে যাতে payment এর পর plan/premium সাথে সাথে session এ আসে
  session: {
    cookieCache: {
      enabled: false,
    },
  },
});
