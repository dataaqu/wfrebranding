import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import * as schema from "./schema";

/* Admin sign-in: email + password. There is no public sign-up: accounts are made by another admin on /admin/users,
   and the first one by `npm run admin:create`. Every account has the same rights. */
export const MIN_PASSWORD = 10;
export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: MIN_PASSWORD },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  // stored in the database, so a restart does not reset the count of wrong passwords
  rateLimit: { enabled: true, storage: "database", customRules: { "/sign-in/email": { window: 60, max: 5 } } },
  advanced: { ipAddress: { ipAddressHeaders: ["x-real-ip"] } }, // set by Railway; x-forwarded-for can be sent by the visitor
});

export const currentAdmin = cache(async () => (await auth.api.getSession({ headers: await headers() }))?.user ?? null);
/** Call first in EVERY admin page and server action: a layout check alone does not protect them. */
export async function requireAdmin() {
  return (await currentAdmin()) ?? redirect("/admin/login");
}
