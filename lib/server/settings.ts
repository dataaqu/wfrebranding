import "server-only";
import { eq } from "drizzle-orm";
import type { Kind } from "../forms";
import { db } from "./db";
import { setting } from "./schema";

/** `to`: who gets each form by email. `months`: how long they are kept ("requests" = quote + chat). */
export type FormSettings = { to: Record<Kind, string[]>; months: { cv: number; requests: number } };
export const DEFAULTS: FormSettings = { to: { cv: [], quote: [], chat: [] }, months: { cv: 12, requests: 24 } };

export async function getFormSettings(): Promise<FormSettings> {
  const v = (await db.select().from(setting).where(eq(setting.key, "forms")))[0]?.value as Partial<FormSettings> | undefined;
  return { to: { ...DEFAULTS.to, ...v?.to }, months: { ...DEFAULTS.months, ...v?.months } };
}
export async function setFormSettings(value: FormSettings) {
  await db.insert(setting).values({ key: "forms", value }).onConflictDoUpdate({ target: setting.key, set: { value, updatedAt: new Date() } });
}
