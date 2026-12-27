"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WMark } from "@/components/brand/design-system";
import { authClient } from "./auth-client";

const ITEMS = [
  { href: "/admin/blog", label: "ბლოგი" },
  { href: "/admin/jobs", label: "ვაკანსიები" },
  { href: "/admin/applications", label: "რეზიუმეები" },
  { href: "/admin/requests", label: "მოთხოვნები" },
  { href: "/admin/settings", label: "პარამეტრები" },
  { href: "/admin/users", label: "ადმინები" },
];

export default function Sidebar({ email }: { email: string }) {
  const path = usePathname();
  const item = "flex min-h-11 shrink-0 items-center justify-between gap-3 whitespace-nowrap px-4 text-[15px] font-medium";
  return (
    <aside className="flex flex-col bg-ink-950 text-white lg:sticky lg:top-0 lg:h-svh">
      <Link href="/admin" className="flex items-center gap-3 px-6 pb-4 pt-6 lg:pt-8"><WMark className="h-9 w-auto" /><span className="wf-sub text-[15px] font-bold">ადმინ პანელი</span></Link>
      <nav aria-label="ადმინის მენიუ" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:mt-4 lg:flex-1 lg:flex-col lg:overflow-visible">
        {ITEMS.map((x) => (
          <Link key={x.href} href={x.href} aria-current={path.startsWith(x.href) ? "page" : undefined} className={`${item} outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-volt-500 ${path.startsWith(x.href) ? "bg-brand-500" : "hover:bg-white/10"}`}>{x.label}</Link>))}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-white/10 px-6 py-3 text-[13px] lg:block lg:py-5">
        <p className="truncate text-white/70">{email}</p>
        <p className="flex gap-5">
          <a href="/ka" target="_blank" className="inline-flex min-h-11 items-center hover:text-volt-500">საიტის ნახვა</a>
          <button type="button" className="min-h-11 hover:text-volt-500" onClick={async () => { await authClient.signOut(); location.assign("/admin/login"); }}>გასვლა</button>
        </p>
      </div>
    </aside>
  );
}
