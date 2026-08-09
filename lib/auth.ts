import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/auth-schema";
import { allowlist } from "@/db/schema";

export type UserRole = "admin" | "doctor" | "nurse" | "parent";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "parent",
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const email = user.email.toLowerCase();

          const [approved] = await db
            .select()
            .from(allowlist)
            .where(eq(allowlist.email, email));

          if (!approved) {
            throw new APIError("FORBIDDEN", {
              message:
                "Your account hasn't been set up yet. Please contact your administrator.",
            });
          }

          return {
            data: {
              ...user,
              role: approved.role,
            },
          };
        },
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  onAPIError: {
    errorURL: "/login",
  },
});
