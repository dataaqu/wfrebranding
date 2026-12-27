/** Runs once when the server starts: the regular background work (emails to retry, old submissions to delete). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build" || !process.env.DATABASE_URL) return;
  const { housekeeping } = await import("./lib/server/submissions");
  const every = Number(process.env.HOUSEKEEPING_MS) || 5 * 60_000; // shorter in tests
  let busy = false;
  setInterval(async () => { if (busy) return; busy = true; try { await housekeeping(); } finally { busy = false; } }, every).unref();
}
