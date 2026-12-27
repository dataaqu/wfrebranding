import "server-only";

/** The request's body, or null once it is longer than `max` (checked while reading: the length header may be missing). */
export async function readBody(req: Request, max: number): Promise<Buffer | null> {
  if (Number(req.headers.get("content-length")) > max) return null;
  const parts: Uint8Array[] = [];
  let size = 0;
  for (const reader = req.body?.getReader(); reader;) {
    const { done, value } = await reader.read();
    if (done) break;
    if ((size += value.length) > max) { await reader.cancel().catch(() => {}); return null; }
    parts.push(value);
  }
  return Buffer.concat(parts);
}

/** Logs an error without the visitor's data: a failed query's own message lists every value it was given. */
export function logError(where: string, e: unknown) {
  const cause = (e as { cause?: { code?: string; message?: string } })?.cause;
  console.error(where, cause ? `${cause.code ?? ""} ${cause.message ?? ""}` : e instanceof Error ? `${e.name}: ${e.message.slice(0, 300)}` : "unknown error");
}
