"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/server/auth";
import { deliver, removeSubmissions } from "@/lib/server/submissions";

const refresh = () => { revalidatePath("/admin/requests"); revalidatePath("/admin/applications"); };

export async function deleteSubmission(id: string) {
  await requireAdmin();
  await removeSubmissions([String(id)]);
  refresh();
}
export async function resendMail(id: string) {
  await requireAdmin();
  await deliver(String(id), true);
  refresh();
}
