"use client";

import { useState } from "react";
import { WMark, chamfer } from "@/components/brand/design-system";
import { authClient } from "./auth-client";
import { FIELD, LABEL, PRIMARY } from "./ui";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError("");
    const { error } = await authClient.signIn.email({ email: String(f.get("email")).trim(), password: String(f.get("password")) })
      .catch(() => ({ error: { status: 0 } }));
    if (!error) { location.assign("/admin"); return; }
    setBusy(false);
    setError(error.status === 429 ? "ძალიან ბევრი მცდელობა იყო. სცადეთ ერთ წუთში." : error.status === 401 ? "ელფოსტა ან პაროლი არასწორია." : "შესვლა ვერ მოხერხდა. სცადეთ თავიდან.");
  }
  return (
    <div className="w-full max-w-[420px] bg-white px-7 py-10 md:px-10" style={chamfer(32, "tr")}>
      <WMark className="h-12 w-auto" />
      <h1 className="wf-head mt-7 text-2xl">ადმინ პანელი</h1>
      <form onSubmit={submit} method="post" className="mt-7 space-y-5">
        <label className="block"><span className={LABEL}>ელფოსტა</span><input name="email" type="email" required autoComplete="username" autoFocus className={FIELD} /></label>
        <label className="block"><span className={LABEL}>პაროლი</span><input name="password" type="password" required autoComplete="current-password" className={FIELD} /></label>
        <p role="alert" className="text-[14px] text-[#be123c] empty:hidden">{error}</p>
        <button disabled={busy} className={`${PRIMARY} w-full`} style={chamfer(12, "br")}>{busy ? "მოწმდება…" : "შესვლა"}</button>
      </form>
    </div>
  );
}
