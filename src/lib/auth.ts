import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { db, mongoClient } from "./db";
import { jwt } from "better-auth/plugins";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: process.env.BETTER_AUTH_URL
    ? [process.env.BETTER_AUTH_URL]
    : [],
  database: mongodbAdapter(db, {
    client: mongoClient,
  }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [jwt()],
  session: {

    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60

    }
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },
  user: {
    // Extra fields stored on the `user` document.
    additionalFields: {
      role: {
        type: "string",
        required: false,
        // Client can send the chosen role on email sign-up.
        input: true,
        // Social (Google) sign-ups don't send a role → default to "student".
        defaultValue: "student",
      },
      premium: {
        type: "boolean",
        required: false,
        // Never accepted from the client — always controlled by the server.
        input: false,
        defaultValue: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        // Runs for EVERY sign-up (email/password and social).
        // Guarantees each new user starts with `premium: false` and a role.
        before: async (user) => ({
          data: {
            ...user,
            role:
              typeof user.role === "string" && user.role.length > 0
                ? user.role
                : "student",
            premium: false,
          },
        }),
      },
    },
  },

});
