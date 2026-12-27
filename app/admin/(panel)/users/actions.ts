"use server";

import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { MIN_PASSWORD, auth, requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { account, session, user } from "@/lib/server/schema";

export type Result = { ok?: string; error?: string };
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const weak = (p: string) => p.length < MIN_PASSWORD || p.length > 128;
const WEAK = { error: `პაროლი ${MIN_PASSWORD}-დან 128 სიმბოლომდე უნდა იყოს.` };

export async function addAdmin(_: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  const name = text(f, "name").slice(0, 100), email = text(f, "email").toLowerCase(), password = String(f.get("password") ?? "");
  if (!name || email.length > 200 || !/^\S+@\S+\.\S+$/.test(email)) return { error: "შეავსეთ სახელი და სწორი ელფოსტა." };
  if (weak(password)) return WEAK;
  const id = randomUUID(), hash = await hashPassword(password);
  const added = await db.transaction(async (tx) => {
    const rows = await tx.insert(user).values({ id, name, email, emailVerified: true }).onConflictDoNothing().returning({ id: user.id });
    if (rows.length) await tx.insert(account).values({ id: randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash });
    return rows.length > 0;
  });
  if (!added) return { error: "ეს ელფოსტა უკვე დამატებულია." };
  revalidatePath("/admin/users");
  return { ok: `${email} დაემატა.` };
}

export async function renameAdmin(id: string, _: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  const name = text(f, "name").slice(0, 100);
  if (!name) return { error: "შეავსეთ სახელი." };
  const rows = await db.update(user).set({ name, updatedAt: new Date() }).where(eq(user.id, id)).returning({ id: user.id });
  if (!rows.length) return { error: "ეს ადმინი ვეღარ მოიძებნა." };
  revalidatePath("/admin", "layout");
  return { ok: "სახელი შეიცვალა." };
}

/** New password for any admin, yourself included. Signs that person out everywhere; your own current session stays. */
export async function setPassword(id: string, _: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  const password = String(f.get("password") ?? "");
  if (weak(password)) return WEAK;
  const mine = (await auth.api.getSession({ headers: await headers() }))?.session.id ?? "";
  const hash = await hashPassword(password);
  const done = await db.transaction(async (tx) => {
    const rows = await tx.update(account).set({ password: hash, updatedAt: new Date() }).where(and(eq(account.userId, id), eq(account.providerId, "credential"))).returning({ id: account.id });
    await tx.delete(session).where(and(eq(session.userId, id), ne(session.id, mine)));
    return rows.length > 0;
  });
  return done ? { ok: "პაროლი შეიცვალა." } : { error: "ეს ადმინი ვეღარ მოიძებნა." };
}

export async function removeAdmin(id: string): Promise<Result> {
  const me = await requireAdmin();
  if (me.id === id) return { error: "საკუთარ ანგარიშს ვერ წაშლით." }; // also keeps at least one admin
  await db.delete(user).where(eq(user.id, id));
  revalidatePath("/admin/users");
  return { ok: "წაიშალა." };
}
