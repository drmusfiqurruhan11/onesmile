import { ArrowLeft, ArrowRight } from "lucide-react";

type Side = "left" | "right";

/* Scroll-driven pointer label: a dot on the target + a solid white card with a Lucide arrow pointing at it.
   `side` = where the card sits relative to the dot (desktop); `sideMobile` overrides below 768px.
   Position is set by the parent (style left/top), so it can be measured at runtime. No gradients, no glass. */
const CARD: Record<string, string> = {
  "left-left": "right-9 md:right-[3.25rem]",
  "right-right": "left-9 md:left-[3.25rem]",
  "left-right": "left-9 md:left-auto md:right-[3.25rem]", // desktop left, mobile right
  "right-left": "right-9 md:right-auto md:left-[3.25rem]", // desktop right, mobile left
};
const LINE: Record<string, string> = {
  "left-left": "right-3",
  "right-right": "left-3",
  "left-right": "left-3 md:left-auto md:right-3",
  "right-left": "right-3 md:right-auto md:left-3",
};

export default function Callout({
  side = "left", sideMobile, title, body, className = "", accent = "var(--green-500)", style, reach,
}: {
  side?: Side; sideMobile?: Side; title: string; body?: string; className?: string; accent?: string; style?: React.CSSProperties;
  /** laptop only: distance from the dot to the card (long leader line), e.g. "22vw" */
  reach?: string;
}) {
  const m = sideMobile ?? side;
  const key = `${side}-${m}`;
  const far = reach && key === "left-left";
  const cardPos = far ? "right-9 md:right-[var(--reach)]" : CARD[key];
  const linePos = far ? "right-3 md:w-[calc(var(--reach)-0.75rem)]" : `${LINE[key]} md:w-10`;
  const icon = (s: Side, cls: string) =>
    s === "left" ? <ArrowRight className={`h-4 w-4 shrink-0 ${cls}`} style={{ color: accent }} strokeWidth={2.5} />
                 : <ArrowLeft className={`h-4 w-4 shrink-0 ${cls}`} style={{ color: accent }} strokeWidth={2.5} />;
  return (
    <div className={`pointer-events-none invisible absolute z-20 ${className}`} style={far ? { ...style, ["--reach" as string]: reach } : style}>
      <span className="absolute -left-2 -top-2 block h-4 w-4 rounded-full border-2 border-white" style={{ background: accent }} />
      <span className="absolute -left-4 -top-4 block h-8 w-8 animate-ping rounded-full border border-white/70" />
      <span className={`absolute top-0 h-px w-6 bg-white ${linePos}`} />
      <div className={`absolute top-0 w-[min(14rem,48vw)] -translate-y-1/2 rounded-2xl bg-white px-3.5 py-3 text-[var(--ink)] shadow-[0_10px_30px_rgba(0,0,0,0.18)] md:w-64 md:px-4 ${cardPos}`}>
        <div className="flex items-center gap-2">
          {/* arrow always on the edge facing the dot */}
          {m === "right" && icon("right", side === "right" ? "" : "md:hidden")}
          {side === "right" && m !== "right" && icon("right", "hidden md:block")}
          <span className="text-sm font-semibold leading-tight md:text-base">{title}</span>
          {m === "left" && icon("left", `ml-auto ${side === "left" ? "" : "md:hidden"}`)}
          {side === "left" && m !== "left" && icon("left", "ml-auto hidden md:block")}
        </div>
        {body && <p className="mt-1 text-xs leading-snug text-[var(--ink-60)] md:text-[13px]">{body}</p>}
      </div>
    </div>
  );
}
