import { asc } from "drizzle-orm";
import { AddAdmin, AdminRow } from "@/components/admin/Users";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { user } from "@/lib/server/schema";

export default async function UsersPage() {
  const me = await requireAdmin();
  const admins = await db.select({ id: user.id, name: user.name, email: user.email }).from(user).orderBy(asc(user.createdAt));
  return (
    <div className="max-w-4xl">
      <h1 className="wf-head text-3xl">ადმინები</h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-7 text-[#4b4b66]">ყველა ადმინს ერთნაირი უფლება აქვს: ხედავს და ცვლის ყველაფერს.</p>
      <ul className="mt-8 divide-y divide-[#e9e7f4] bg-white">{admins.map((a) => <AdminRow key={a.id} admin={a} me={a.id === me.id} />)}</ul>
      <h2 className="mt-12 text-xl font-semibold">ახალი ადმინი</h2>
      <AddAdmin />
    </div>
  );
}
