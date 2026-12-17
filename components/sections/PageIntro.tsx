import { Reveal } from "@/components/brand/design-system";

/** Page title (the page's h1) with a short line of copy, optionally led by a small heading. */
export default function PageIntro({ title, text, lead, titleClassName = "text-5xl md:text-7xl" }: { title: string; text: string; lead?: string; titleClassName?: string }) {
  return (
    <section className="bg-white pb-12 pt-6 md:pb-16">
      <Reveal id="page-intro" className="mx-auto flex max-w-[1600px] flex-wrap items-end justify-between gap-x-10 gap-y-5 px-6 md:px-10 lg:px-16">
        <h1 className={`wf-head ${titleClassName}`} style={{ color: "#04042b" }}>{title}</h1>
        {lead ? (
          <div className="max-w-lg">
            <h2 className="wf-head text-xl leading-tight md:text-2xl" style={{ color: "#04042b" }}>{lead}</h2>
            <p className="mt-3 text-base leading-7 text-[#4b4b66]">{text}</p>
          </div>
        ) : (
          <p className="max-w-md text-base leading-7 text-[#4b4b66]">{text}</p>
        )}
      </Reveal>
    </section>
  );
}
