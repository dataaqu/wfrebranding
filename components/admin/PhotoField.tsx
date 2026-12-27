"use client";

import { useRef, useState } from "react";
import { mediaSrc } from "@/lib/blog";
import { DANGER, QUIET } from "./ui";
import { PHOTO_TYPES, uploadPhoto } from "./upload";

/** One photo: pick, replace, remove. */
export default function PhotoField({ label, hint, value, onChange }: { label: string; hint?: string; value: string | null; onChange: (id: string | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({});
  async function pick(file?: File) {
    if (!file) return;
    setState({ busy: true });
    try { onChange((await uploadPhoto(file)).id); setState({}); } catch (e) { setState({ error: (e as Error).message }); }
  }
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-[14px] font-medium">{label}</p>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mediaSrc(value, 640)} alt="" className="mb-1 aspect-[16/10] w-full bg-[#f3f2fd] object-cover" />
      )}
      <input ref={input} type="file" accept={PHOTO_TYPES} className="sr-only" tabIndex={-1} aria-label={label} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
      {value ? (
        <div className="-mx-3 flex"><button type="button" disabled={state.busy} onClick={() => input.current?.click()} className={QUIET}>{state.busy ? "იტვირთება…" : "შეცვლა"}</button><button type="button" disabled={state.busy} onClick={() => onChange(null)} className={DANGER}>მოხსნა</button></div>
      ) : (
        <button type="button" disabled={state.busy} onClick={() => input.current?.click()} className="flex aspect-[16/7] w-full items-center justify-center border border-dashed border-[#b9b2ec] bg-[#fbfaff] text-[14px] font-medium text-brand-600 outline-none hover:bg-[#f1efff] focus-visible:ring-2 focus-visible:ring-brand-500">{state.busy ? "იტვირთება…" : "ფოტოს ატვირთვა"}</button>
      )}
      {hint && <p className="mt-1 text-[13px] leading-5 text-[#6f6e88]">{hint}</p>}
      <p role="alert" className="mt-1 text-[14px] text-[#be123c] empty:hidden">{state.error}</p>
    </div>
  );
}
