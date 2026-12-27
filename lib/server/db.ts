import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// postgres() connects on the first query, so `next build` works without a database. One pool survives dev reloads.
const g = globalThis as unknown as { wfSql?: ReturnType<typeof postgres> };
const sql = (g.wfSql ??= postgres(process.env.DATABASE_URL ?? "postgres://missing-DATABASE_URL", { max: 10 }));
export const db = drizzle(sql, { schema });
