import { NextResponse, type NextRequest } from "next/server";

/* Language routing. English is served at the plain URLs and rewritten to /en internally (app/[lang]);
   Georgian is served as is under /ka. A typed /en/... URL redirects to its plain form so each page has one URL. */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/ka" || pathname.startsWith("/ka/")) return NextResponse.next();
  // our own rewrite below comes back through here as /en/...: let it through
  if (request.headers.get("x-wf-lang") === "en") return NextResponse.next();
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  const url = request.nextUrl.clone();
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  url.search = search;
  const headers = new Headers(request.headers);
  headers.set("x-wf-lang", "en");
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  // pages only: skip Next internals, API routes, the admin panel and any file with an extension (assets, icons, robots…)
  matcher: ["/((?!_next/|api/|admin(?:/|$)|.*\\..*).*)"],
};
