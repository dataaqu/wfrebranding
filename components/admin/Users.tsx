"use client";

import { useActionState, useState, useTransition } from "react";
import { addAdmin, removeAdmin, renameAdmin, setPassword, type Result } from "@/app/admin/(panel)/users/actions";
import { chamfer } from "@/components/brand/design-system";
import { DANGER, FIELD, LABEL, PRIMARY, QUIET } from "./ui";

const Message = ({ r }: { r: Result }) => <p role="status" className={`text-[14px] empty:hidden ${r.error ? "text-[#be123c]" : "text-[#15803d]"}`}>{r.error ?? r.ok}</p>;

export function AddAdmin() {
  const [r, action, busy] = useActionState(addAdmin, {});
  return (
    <form action={action} className="mt-5 grid gap-5 bg-white p-6 md:grid-cols-3 md:p-8">
      <label><span className={LABEL}>სახელი</span><input name="name" required maxLength={100} autoComplete="off" className={FIELD} /></label>
      <label><span className={LABEL}>ელფოსტა</span><input name="email" type="email" required autoComplete="off" className={FIELD} /></label>
      <label><span className={LABEL}>პაროლი (მინ. 10 სიმბოლო)</span><input name="password" type="password" required minLength={10} maxLength={128} autoComplete="new-password" className={FIELD} /></label>
      <div className="flex flex-wrap items-center gap-5 md:col-span-3"><button disabled={busy} className={PRIMARY} style={chamfer(12, "br")}>{busy ? "ემატება…" : "დამატება"}</button><Message r={r} /></div>
    </form>
  );
}

export function AdminRow({ admin, me }: { admin: { id: string; name: string; email: string }; me: boolean }) {
  const [open, setOpen] = useState<"name" | "password" | "remove" | null>(null);
  const [r, action, busy] = useActionState(setPassword.bind(null, admin.id), {});
  const [named, rename, renaming] = useActionState(renameAdmin.bind(null, admin.id), {});
  const [removed, setRemoved] = useState<Result>({});
  const [removing, start] = useTransition();
  return (
    <li className="px-6 py-4 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="min-w-0"><p className="font-semibold">{admin.name}{me && <span className="ml-2 text-[13px] font-normal text-[#6f6e88]">(თქვენ)</span>}</p><p className="break-all text-[14px] text-[#4b4b66]">{admin.email}</p></div>
        <div className="-mx-3 flex flex-wrap">
          <button type="button" aria-expanded={open === "name"} onClick={() => setOpen(open === "name" ? null : "name")} className={QUIET}>სახელის შეცვლა</button>
          <button type="button" aria-expanded={open === "password"} onClick={() => setOpen(open === "password" ? null : "password")} className={QUIET}>პაროლის შეცვლა</button>
          {!me && <button type="button" aria-expanded={open === "remove"} onClick={() => setOpen(open === "remove" ? null : "remove")} className={DANGER}>წაშლა</button>}
        </div>
      </div>
      {open === "name" && (
        <form action={rename} className="mt-3 flex flex-wrap items-end gap-3 pb-2">
          <label className="w-full max-w-xs"><span className={LABEL}>სახელი</span><input key={admin.name} name="name" required maxLength={100} defaultValue={admin.name} autoComplete="off" autoFocus className={FIELD} /></label>
          <button disabled={renaming} className={PRIMARY} style={chamfer(12, "br")}>შენახვა</button>
          <div className="w-full"><Message r={named} /></div>
        </form>
      )}
      {open === "password" && (
        <form action={action} className="mt-3 flex flex-wrap items-end gap-3 pb-2">
          <label className="w-full max-w-xs"><span className={LABEL}>ახალი პაროლი (მინ. 10 სიმბოლო)</span><input name="password" type="password" required minLength={10} maxLength={128} autoComplete="new-password" autoFocus className={FIELD} /></label>
          <button disabled={busy} className={PRIMARY} style={chamfer(12, "br")}>შენახვა</button>
          <div className="w-full"><Message r={r} /></div>
        </form>
      )}
      {open === "remove" && (
        <div className="mt-3 flex flex-wrap items-center gap-3 pb-2">
          <p className="text-[14px]">{admin.name} ვეღარ შევა ადმინში. წავშალოთ?</p>
          <button type="button" disabled={removing} onClick={() => start(async () => setRemoved(await removeAdmin(admin.id)))} className={DANGER}>დიახ, წაშლა</button>
          <button type="button" onClick={() => setOpen(null)} className={QUIET}>გაუქმება</button>
          <Message r={removed} />
        </div>
      )}
    </li>
  );
}
