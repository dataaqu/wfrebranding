"use client";

import { useEffect, useState } from "react";
import type { Kind } from "@/lib/forms";
import { useLang } from "@/lib/i18n-client";

let months: Promise<{ cv?: number; requests?: number }> | undefined;

/** What happens to the visitor's data, under each form; the storage time comes from the admin's settings. Also holds
    the field only robots fill in. */
export default function FormConsent({ kind, className = "" }: { kind: Kind; className?: string }) {
  const ka = useLang() === "ka";
  const [n, setN] = useState<number>();
  useEffect(() => {
    months ??= fetch("/api/forms").then((r) => (r.ok ? r.json() : {})).catch(() => { months = undefined; return {}; }); // asked again by the next form
    let on = true;
    void months.then((m) => { if (on) setN(kind === "cv" ? m.cv : m.requests); });
    return () => { on = false; };
  }, [kind]);
  return (
    <>
      <input name="hp_check" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" />
      <p className={`text-[12px] leading-5 text-[#6f6e88] ${className}`}>
        {ka ? `გაგზავნით ეთანხმებით, რომ მონაცემებს მხოლოდ ${kind === "cv" ? "თქვენი განაცხადის განხილვისთვის" : "თქვენს მოთხოვნაზე პასუხისთვის"} გამოვიყენებთ${n ? ` და ${n} თვის შემდეგ წავშლით` : ""}.`
          : `By sending, you agree that we use your details only to ${kind === "cv" ? "consider your application" : "answer your request"}${n ? ` and delete them after ${n} ${n === 1 ? "month" : "months"}` : ""}.`}
      </p>
    </>
  );
}
