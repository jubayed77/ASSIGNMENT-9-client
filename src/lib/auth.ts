import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { db, mongoClient } from "./db";

const baseURL = (
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000"
).replace(/\/+$/, "");

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,

  database: mongodbAdapter(db, { client: mongoClient }),

  emailAndPassword: {
    enabled: true,
  },

  plugins: [jwt()],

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
