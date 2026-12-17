import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import type { auth } from "./auth";

const baseURL = (
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000"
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
