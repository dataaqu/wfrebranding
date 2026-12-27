// First admin (later ones are added on /admin/users):  ADMIN_PASSWORD=… npm run admin:create -- email "Name"
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import postgres from "postgres";

const [email, name = "Admin"] = process.argv.slice(2), password = process.env.ADMIN_PASSWORD ?? "";
if (!email?.includes("@") || password.length < 10) { console.error("Needs an email argument and ADMIN_PASSWORD of at least 10 characters."); process.exit(1); }
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set.");
const sql = postgres(process.env.DATABASE_URL, { max: 1 });
const id = randomUUID(), hash = await hashPassword(password);
await sql.begin(async (tx) => {
  await tx`insert into "user" (id, name, email, email_verified) values (${id}, ${name}, ${email.toLowerCase()}, true)`;
  await tx`insert into account (id, account_id, provider_id, user_id, password) values (${randomUUID()}, ${id}, 'credential', ${id}, ${hash})`;
});
await sql.end();
console.log(`Admin created: ${email}`);
