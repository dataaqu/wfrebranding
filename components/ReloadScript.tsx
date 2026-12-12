"use client";

/* Page reload: skip the intro loader and start at the top (the browser would otherwise restore the old scroll
   position, under the loader). Runs from the server HTML before first paint. Switching EN/KA re-renders the root
   layout in the browser, where React warns about executable <script> tags (and never runs them anyway), so a
   client render gets an inert type; hydration keeps the server's attribute. */
const CODE = `try{var n=performance.getEntriesByType("navigation")[0];if(n&&n.type==="reload"){document.documentElement.classList.add("wf-reload");if("scrollRestoration" in history)history.scrollRestoration="manual";var u=0,k=0,t=function(){u||scrollTo({top:0,left:0,behavior:"instant"})},f=function(){scrollY&&t();++k<60&&requestAnimationFrame(f)};["wheel","touchstart","keydown"].forEach(function(e){addEventListener(e,function(){u=1},{once:!0,passive:!0})});requestAnimationFrame(f);addEventListener("load",t)}}catch(e){}`;

export default function ReloadScript() {
  return <script type={typeof window === "undefined" ? undefined : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: CODE }} />;
}
