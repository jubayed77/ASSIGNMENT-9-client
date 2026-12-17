import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import type { auth } from "./auth";

export const authClient = createAuthClient({

  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
  // cookieCache বন্ধ রাখা হয়েছে যাতে payment এর পর plan/premium সাথে সাথে session এ আসে
  session: {
    cookieCache: {
      enabled: false,
    },
  },

});
