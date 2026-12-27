"use client";

import { useState, useTransition } from "react";
import { deleteSubmission, resendMail } from "@/app/admin/(panel)/requests/actions";
import { DANGER, QUIET } from "./ui";

export default function SubmissionActions({ id, canResend }: { id: string; canResend: boolean }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const run = (act: (id: string) => Promise<void>) => start(async () => { setError(""); try { await act(id); } catch { setError("ვერ მოხერხდა. სცადეთ თავიდან."); } });
  return (
    <>
      {canResend && <button type="button" disabled={busy} onClick={() => run(resendMail)} className={QUIET}>მეილის ხელახლა გაგზავნა</button>}
      {!asking ? <button type="button" onClick={() => setAsking(true)} className={DANGER}>წაშლა</button> : (
        <span className="flex flex-wrap items-center"><span className="px-3 text-[14px]">სამუდამოდ წაიშლება. წავშალოთ?</span>
          <button type="button" disabled={busy} onClick={() => run(deleteSubmission)} className={DANGER}>დიახ, წაშლა</button><button type="button" onClick={() => setAsking(false)} className={QUIET}>გაუქმება</button></span>
      )}
      <span role="alert" className="px-3 text-[14px] text-[#be123c] empty:hidden">{error}</span>
    </>
  );
}
