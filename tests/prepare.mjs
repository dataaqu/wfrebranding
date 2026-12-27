// Empties the TEST database, applies the migrations and adds the test admin.
import { execFileSync } from "node:child_process";
import postgres from "postgres";

if (!/\/weforward_test$/.test(process.env.DATABASE_URL ?? "")) throw new Error("Only for the test database.");
const sql = postgres(process.env.DATABASE_URL, { max: 1, onnotice: () => {} });
await sql.unsafe("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public");
await sql.end();
execFileSync("node", ["scripts/migrate.mjs"], { stdio: "inherit" });
execFileSync("node", ["scripts/create-admin.mjs", "admin@example.com", "ტესტი"], { stdio: "inherit", env: { ...process.env, ADMIN_PASSWORD: "admin-password-1" } });
