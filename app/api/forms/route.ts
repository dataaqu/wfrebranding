import { logError } from "@/lib/server/request";
import { getFormSettings } from "@/lib/server/settings";

/** How many months the forms are kept: the consent line under each form shows it. */
export const dynamic = "force-dynamic";
export async function GET() {
  try { return Response.json((await getFormSettings()).months, { headers: { "Cache-Control": "public, max-age=300" } }); }
  catch (e) { logError("form settings", e); return Response.json({}, { status: 500 }); }
}
