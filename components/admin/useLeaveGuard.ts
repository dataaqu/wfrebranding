import { useEffect } from "react";

/** Leaving with unsaved changes asks first (closing the tab, or a link in the admin). */
export function useLeaveGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]");
      if (a && !a.closest(".wf-editor") && a.getAttribute("target") !== "_blank" && !confirm("შეუნახავი ცვლილებები დაიკარგება. გავიდეთ?")) { e.preventDefault(); e.stopPropagation(); }
    };
    addEventListener("beforeunload", unload); document.addEventListener("click", click, true);
    return () => { removeEventListener("beforeunload", unload); document.removeEventListener("click", click, true); };
  }, [dirty]);
}
