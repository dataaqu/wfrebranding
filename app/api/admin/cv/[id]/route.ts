import { eq } from "drizzle-orm";
import { currentAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { getFile } from "@/lib/server/files";
import { submission } from "@/lib/server/schema";
import { cvContentType } from "@/lib/server/submissions";

/** A CV, for signed-in admins only; always a download, never opened inside the site. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await currentAdmin())) return new Response("Sign in first", { status: 401 });
  const [s] = await db.select({ key: submission.fileKey, name: submission.fileName }).from(submission).where(eq(submission.id, (await params).id));
  const body = s?.key ? await getFile(s.key) : null;
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(body, { headers: { "Content-Type": cvContentType(s.key!), "Content-Disposition": `attachment; filename="cv.${s.key!.split(".").pop()}"; filename*=UTF-8''${encodeURIComponent(s.name!).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
