import { after } from "next/server";
import { CV_MAX_MB, isEmail, isKind, isPhone } from "@/lib/forms";
import { getJob } from "@/lib/server/jobs";
import { logError, readBody } from "@/lib/server/request";
import { cvType, deliver, saveSubmission, tooMany } from "@/lib/server/submissions";

const no = (status: number) => Response.json({ ok: false }, { status });
const ok = () => Response.json({ ok: true });

/** The public forms: checked, stored, then emailed. "ok" means stored. */
export async function POST(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!isKind(kind)) return no(404);
  const from = req.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return no(403); // a form on somebody else's page
  try {
    if (await tooMany(req.headers.get("x-real-ip") ?? "unknown")) return no(429);
    const body = await readBody(req, kind === "cv" ? CV_MAX_MB * 1024 * 1024 + 100_000 : 100_000);
    if (!body) return no(413);
    const f = await new Response(new Uint8Array(body), { headers: { "content-type": req.headers.get("content-type") ?? "" } }).formData().catch(() => null);
    if (!f) return no(400);
    const s = (k: string, max: number) => { const v = f.get(k); return typeof v === "string" ? v.replace(/\u0000/g, "").trim().slice(0, max) : ""; };
    if (s("hp_check", 10)) return ok(); // a field people never see; only robots fill it in
    const data = { kind, lang: s("lang", 2) === "ka" ? "ka" as const : "en" as const, name: (kind === "quote" ? `${s("first", 100)} ${s("last", 100)}`.trim() : s("name", 200)).replace(/\s+/g, " "),
      email: s("email", 201), phone: s("phone", 40), company: s("company", 200), position: "", jobId: undefined as string | undefined, message: s("message", 5000) };
    if (!data.name || (kind === "chat" ? !isPhone(data.phone) || !data.message : !isEmail(data.email))) return no(400);
    let file;
    if (kind === "cv") {
      const cv = f.get("file");
      if (!(cv instanceof File) || !cv.size) return no(415);
      if (cv.size > CV_MAX_MB * 1024 * 1024) return no(413);
      const body = Buffer.from(await cv.arrayBuffer()), ext = cvType(cv.name, body);
      if (!ext) return no(415);
      const wanted = s("job", 40), job = wanted ? await getJob({ id: wanted }) : null; // closed a minute ago? still counts
      if (job) { data.jobId = job.id; data.position = (job.ka?.title || job.en?.title)!; }
      file = { body, ext, name: cv.name.replace(/[\u0000-\u001f"\\/]/g, "_").slice(-150) };
    }
    const id = await saveSubmission(data, file);
    after(() => deliver(id).catch((e) => logError("form email", e)));
    return ok();
  } catch (e) { logError("form", e); return no(500); }
}
