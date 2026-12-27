import { getFile } from "@/lib/server/files";
import { mediaKey } from "@/lib/server/media";

const NAME = /^[0-9a-f-]{36}-(?:(?:640|1280|2000)\.webp|share\.jpg)$/;

/** Blog photos from the private bucket. A file never changes under its name, so browsers keep it for a year. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const body = NAME.test(file) ? await getFile(mediaKey(file)) : null;
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(body, { headers: { "Content-Type": file.endsWith("jpg") ? "image/jpeg" : "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
