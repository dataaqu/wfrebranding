import { MARK_BODY, MARK_DOT_L, MARK_DOT_R, WORDMARK } from "@/components/brand/design-system";
import type { Kind, Spec } from "@/lib/containers";

/* Flat drawing of a container for the size guide: side view and door end, both to the same scale (1 unit = 1 cm of
   the outer size), with the inner dimensions on measuring lines. On wide screens a 20′ is drawn shorter than a 45′. */

const LONGEST = 13.716;
const C = { body: "#644ff2", rib: "#5140d6", frame: "#3f2fc0", pale: "#eceafa", paleRib: "#d3cff0", steel: "#c9c5ff", lime: "#d5f476", dark: "#15153f", wood: "#a296f7" };

function Castings({ w, h, bottomOnly }: { w: number; h: number; bottomOnly?: boolean }) {
  return <>{[0, w - 18].flatMap((x) => (bottomOnly ? [h - 13] : [0, h - 13]).map((y) => <rect key={`${x}-${y}`} x={x} y={y} width={18} height={13} fill={C.steel} />))}</>;
}

function Logo({ x, y, width, fill }: { x: number; y: number; width: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${width / 1230})`} fill={fill}>
      <polygon points={MARK_DOT_L} /><polygon points={MARK_DOT_R} /><polygon points={MARK_BODY} />
      {WORDMARK.map(([d, dx]) => <path key={dx} d={d} transform={`translate(${236 + dx} 70)`} fillRule="evenodd" />)}
    </g>
  );
}

function Side({ kind, w, h }: { kind: Kind; w: number; h: number }) {
  if (kind === "platform" || kind === "flatrack") {
    const deck = kind === "platform" ? h : w > 1000 ? 61 : 37, top = h - deck;
    return (
      <>
        {kind === "flatrack" && [0, w - 22].map((x) => <rect key={x} x={x} width={22} height={h} fill={C.body} />)}
        <rect y={top} width={w} height={deck} fill={C.frame} />
        <rect x={kind === "flatrack" ? 22 : 0} y={top} width={kind === "flatrack" ? w - 44 : w} height={7} fill={C.wood} />
        {Array.from({ length: Math.floor((w - 120) / 100) }, (_, i, a = Math.floor((w - 120) / 100)) => <rect key={i} x={60 + ((w - 120) / a) * (i + 0.5) - 8} y={top + deck * 0.35} width={16} height={deck * 0.4} fill={C.steel} />)}
        <Castings w={w} h={h} bottomOnly={kind === "platform"} />
      </>
    );
  }
  const cold = kind === "reefer", n = Math.round((w - 40) / (cold ? 60 : 28)), p = (w - 40) / n, lw = Math.min(w * 0.52, 520);
  return (
    <>
      <rect width={w} height={h} fill={cold ? C.pale : C.body} />
      {Array.from({ length: n }, (_, i) => <rect key={i} x={20 + p * i + p * 0.3} y={18} width={cold ? 2 : p * 0.4} height={h - 36} fill={cold ? C.paleRib : C.rib} />)}
      <path d={`M0 0H${w}V${h}H0ZM16 12V${h - 16}H${w - 16}V12Z`} fill={cold ? C.paleRib : C.frame} fillRule="evenodd" />
      {kind === "opentop" && <path d={`M0 0H${w}V26${Array.from({ length: Math.round(w / 60) }, (_, i, a = Math.round(w / 60)) => `Q${w - (w / a) * (i + 0.5)} 46 ${w - (w / a) * (i + 1)} 26`).join("")}Z`} fill={C.lime} />}
      <Logo x={(w - lw) / 2} y={h / 2 - (lw * 237) / 1230 / 2} width={lw} fill={cold ? C.body : "#fff"} />
      <Castings w={w} h={h} />
    </>
  );
}

function End({ kind, w, h, deck }: { kind: Kind; w: number; h: number; deck: number }) {
  if (kind === "platform" || kind === "flatrack") {
    return (
      <>
        {kind === "flatrack" && <><rect width={w} height={h} fill={C.body} />{Array.from({ length: 7 }, (_, i) => <rect key={i} x={32 + i * 27} y={20} width={12} height={h - deck - 30} fill={C.rib} />)}<path d={`M0 0H${w}V${h}H0ZM16 14V${h}H${w - 16}V14Z`} fill={C.frame} fillRule="evenodd" /></>}
        <rect y={h - deck} width={w} height={deck} fill={C.frame} />
        {[60, w - 96].map((x) => <rect key={x} x={x} y={h - deck * 0.65} width={36} height={deck * 0.32} fill={C.dark} />)}
        <Castings w={w} h={h} bottomOnly={kind === "platform"} />
      </>
    );
  }
  const cold = kind === "reefer";
  return (
    <>
      <rect width={w} height={h} fill={cold ? C.paleRib : C.frame} />
      {[16, w / 2 + 1].map((x) => <rect key={x} x={x} y={14} width={w / 2 - 17} height={h - 30} fill={cold ? C.pale : C.body} />)}
      {[46, 92, w - 92, w - 46].map((x) => (
        <g key={x}><rect x={x - 2} y={18} width={4} height={h - 38} fill={cold ? "#8b86a8" : C.steel} /><rect x={x - 2} y={h * 0.58} width={26} height={6} fill={cold ? C.body : C.lime} /></g>
      ))}
      {kind === "opentop" && <path d={`M0 0H${w}V22H0Z`} fill={C.lime} />}
      <Castings w={w} h={h} />
    </>
  );
}

function Measure({ children }: { children: string }) {
  return (
    <p className="mt-4 text-center text-[13px] font-semibold leading-tight text-volt-500 md:text-[15px]">
      <span aria-hidden="true" className="mb-2 block h-2.5 border-x border-volt-500 bg-[linear-gradient(#d5f476,#d5f476)] bg-[length:100%_1px] bg-center bg-no-repeat" />{children}
    </p>
  );
}

export default function ContainerDrawing({ kind, spec, labels, alt }: { kind: Kind; spec: Spec; labels: { l: string; w: string; h?: string }; alt: string }) {
  const [L, W, H] = spec.ext, w = L * 100, e = W * 100, h = H * 100;
  const deck = kind === "platform" ? h : L > 10 ? 61 : 37;
  return (
    <div role="img" aria-label={alt} className="px-5 py-10 sm:pr-32 md:px-10 md:py-14 md:pr-36">
      {/* columns in metres keep both views to one scale; the last, empty one keeps 20′, 40′ and 45′ to scale too */}
      <div className="grid gap-y-8 sm:gap-x-12 sm:[grid-template-columns:var(--cols)]" style={{ "--cols": `${L}fr ${W}fr ${LONGEST - L}fr` } as React.CSSProperties}>
        <div><svg viewBox={`0 0 ${w} ${h}`} className="block w-full" aria-hidden="true"><Side kind={kind} w={w} h={h} /></svg><Measure>{labels.l}</Measure></div>
        <div className="w-28 sm:w-full">
          <div className="relative">
            <svg viewBox={`0 0 ${e} ${h}`} className="block w-full" aria-hidden="true"><End kind={kind} w={e} h={h} deck={deck} /></svg>
            {labels.h && (
              <p className="absolute inset-y-0 left-full ml-3 flex items-center gap-2 text-[13px] font-semibold leading-tight text-volt-500 md:text-[15px]">
                <span aria-hidden="true" className="w-2.5 self-stretch border-y border-volt-500 bg-[linear-gradient(#d5f476,#d5f476)] bg-[length:1px_100%] bg-center bg-no-repeat" />{labels.h}
              </p>
            )}
          </div>
          <Measure>{labels.w}</Measure>
        </div>
      </div>
    </div>
  );
}
