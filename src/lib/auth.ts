import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { db, mongoClient } from "./db";

const vercelUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL.replace(/\/+$/, "")}`
  : "";

const baseURL = (
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  vercelUrl ||
  "http://localhost:3000"
).replace(/\/+$/, "");

// Trusted origins for production (Vercel) + local dev.
// This prevents BetterAuth from rejecting valid sign-in requests.
const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      vercelUrl,
      "http://localhost:3000",
      "http://localhost:3001",
      "https://mentorlagbe-ten.vercel.app",
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, ""),
      process.env.BETTER_AUTH_URL?.replace(/\/+$/, ""),
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.replace(/\/+$/, ""),
    ].filter((v): v is string => typeof v === "string" && v.length > 0)
  )
);

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,

  database: mongodbAdapter(db, { client: mongoClient }),

  emailAndPassword: {
    enabled: true,
  },

  plugins: [
    jwt({
      jwt: {
        // Keep the JWT small to avoid 431/494 "Request Header Fields Too Large"
        // at the edge (Vercel/Cloudflare) when sent as Authorization: Bearer.
        // Only minimal identity/authorization claims; no large arrays/objects.
        definePayload: ({ user }) => ({
          sub: user.id,
          email: user.email,
          name: user.name ?? undefined,
          role: (user as { role?: string }).role ?? "student",
        }),
      },
    }),
  ],

  // cookieCache বন্ধ রাখা হয়েছে যাতে payment এর পর plan/premium সাথে সাথে session এ আসে
  session: {
    cookieCache: {
      enabled: false,
    },
  },

  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        },
      }
    : {}),

  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        input: true, // client can send on signup
        defaultValue: "student",
      },
      plan: {
        type: "string",
        required: false,
        input: false, // only server can update
        defaultValue: "free",
      },
      premium: {
        type: "boolean",
        required: false,
        input: false, // only server can update
        defaultValue: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const allowedRoles = ["student", "tutor", "mentor"];
          const role =
            typeof user.role === "string" && allowedRoles.includes(user.role)
              ? user.role
              : "student";

          return {
            data: {
              ...user,
              role,
              plan: "free",
              premium: false,
            },
          };
        },
      },
    },
  },
});
