"use client";

import { startTransition, useActionState } from "react";
import { saveSettings } from "@/app/admin/(panel)/settings/actions";
import { chamfer } from "@/components/brand/design-system";
import type { Kind } from "@/lib/forms";
import { DANGER, FIELD, LABEL, PRIMARY } from "./ui";

const TO: [Kind, string][] = [["cv", "რეზიუმეები"], ["quote", "შეთავაზების მოთხოვნები"], ["chat", "შეტყობინებები ჩატიდან"]];

export default function SettingsForm({ to, months }: { to: Record<Kind, string[]>; months: { cv: number; requests: number } }) {
  const [r, action, busy] = useActionState(saveSettings, {});
  // sent by hand, not through action=: React would empty the fields after an error
  const submit = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter); startTransition(() => action(f)); };
  return (
    <form onSubmit={submit} className="mt-8 space-y-8">
      <fieldset className="bg-white p-6 md:p-8"><legend className="contents"><span className="text-xl font-semibold">ვის მოუვიდეს მეილი</span></legend>
        <p className="mt-2 text-[14px] leading-6 text-[#6f6e88]">რამდენიმე მისამართი მძიმით გამოყავით.</p>
        <div className="mt-5 space-y-5">{TO.map(([k, label]) => <label key={k} className="block"><span className={LABEL}>{label}</span><input name={k} defaultValue={to[k].join(", ")} spellCheck={false} autoComplete="off" className={FIELD} />{!to[k].length && <span className="mt-1 block text-[13px] text-[#b45309]">მიმღები მითითებული არ არის, მეილი არავის მოუვა.</span>}</label>)}</div>
      </fieldset>
      <fieldset className="bg-white p-6 md:p-8"><legend className="contents"><span className="text-xl font-semibold">რამდენ ხანს ვინახავთ</span></legend>
        <p className="mt-2 text-[14px] leading-6 text-[#6f6e88]">ვადის გასვლის შემდეგ მონაცემები და ფაილები თავისით წაიშლება. ვადა ფორმის ქვეშაც წერია.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label><span className={LABEL}>რეზიუმეები (თვე)</span><input name="months-cv" type="number" min={1} max={120} required defaultValue={months.cv} className={FIELD} /></label>
          <label><span className={LABEL}>მოთხოვნები (თვე)</span><input name="months-requests" type="number" min={1} max={120} required defaultValue={months.requests} className={FIELD} /></label>
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-5"><button disabled={busy} className={PRIMARY} style={chamfer(12, "br")}>{busy ? "ინახება…" : "შენახვა"}</button>
        <p role="status" className={`text-[14px] empty:hidden ${r.error ? "text-[#be123c]" : "text-[#15803d]"}`}>{r.error ?? r.ok}</p></div>
      {!!r.confirm && <div role="alert" className="bg-[#fff1f2] p-5 text-[15px] leading-6"><p>ახალი ვადით {r.confirm} ძველი ჩანაწერი სამუდამოდ წაიშლება. შევინახოთ?</p><button name="agreed" value={r.confirm} disabled={busy} className={`${DANGER} -ml-3 mt-1`}>დიახ, შევინახოთ</button></div>}
    </form>
  );
}
