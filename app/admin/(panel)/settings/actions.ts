"use server";

import { revalidatePath } from "next/cache";
import { KINDS, isEmail, type Kind } from "@/lib/forms";
import { requireAdmin } from "@/lib/server/auth";
import { getFormSettings, setFormSettings, type FormSettings } from "@/lib/server/settings";
import { countExpired } from "@/lib/server/submissions";

/** `confirm`: how many stored entries the new, shorter time would delete; saved only when sent again with that agreed. */
export type SettingsResult = { ok?: string; error?: string; confirm?: number };

export async function saveSettings(_: SettingsResult, f: FormData): Promise<SettingsResult> {
  await requireAdmin();
  const to = {} as Record<Kind, string[]>;
  for (const k of KINDS) {
    to[k] = [...new Set(String(f.get(k) ?? "").toLowerCase().split(/[\s,;]+/).filter(Boolean))];
    const bad = to[k].find((e) => !isEmail(e));
    if (bad) return { error: `ელფოსტა არასწორია: ${bad.slice(0, 80)}` };
    if (to[k].length > 10) return { error: "ერთ ფორმას მაქსიმუმ 10 მიმღები შეიძლება ჰქონდეს." };
  }
  const months: FormSettings["months"] = { cv: Number(f.get("months-cv")), requests: Number(f.get("months-requests")) };
  if (Object.values(months).some((m) => !Number.isInteger(m) || m < 1 || m > 120)) return { error: "შენახვის ვადა 1-დან 120 თვემდე უნდა იყოს." };
  const old = (await getFormSettings()).months;
  if (months.cv < old.cv || months.requests < old.requests) {
    const n = await countExpired(months);
    if (n && String(f.get("agreed")) !== String(n)) return { confirm: n };
  }
  await setFormSettings({ to, months });
  revalidatePath("/admin/settings");
  return { ok: "შენახულია." };
}
