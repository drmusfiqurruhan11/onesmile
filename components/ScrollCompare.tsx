"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { toBn } from "@/lib/copy";
import AutoScroller from "./AutoScroller";

/* The approved CavityClasses pattern, shared.
   Laptop: section sticks; per item an arrow draws in (4–18%), then a wipe from before to after (38–68%), then it holds.
   Phone: AutoScroller cards, each drawn with a round drag handle. */

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const arrowAt = (f: number) => clamp((f - 0.04) / 0.14);
export const revealAt = (f: number) => clamp((f - 0.38) / 0.3);

/* Scroll progress through a sticky section, 0..count. */
export function useStickyProgress(count: number) {
  const sec = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = sec.current;
      if (!el || window.innerWidth < 768) return;
      const span = el.offsetHeight - window.innerHeight;
      setP(clamp(-el.getBoundingClientRect().top / span) * count * 0.9999);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [count]);
  const jump = (k: number, at = 0.3) => {
    const el = sec.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (span * (k + at)) / count, behavior: "smooth" });
  };
  return { sec, p, jump };
}

/* Drag anywhere inside. Native listeners so the carousel never sees the drag; pan-y keeps page scrolling. */
export function DragBox({ label, children, start = 0 }: { label: string; children: (v: number) => ReactNode; start?: number }) {
  const [v, setV] = useState(start);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    let on = false, raf = 0, last = 0;
    const at = (x: number) => { const r = el.getBoundingClientRect(); last = clamp((x - r.left) / r.width); if (!raf) raf = requestAnimationFrame(() => { raf = 0; setV(last); }); };
    const down = (e: PointerEvent) => { on = true; e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch {} at(e.clientX); };
    const move = (e: PointerEvent) => { if (!on) return; e.stopPropagation(); at(e.clientX); };
    const up = (e: PointerEvent) => { on = false; e.stopPropagation(); };
    const touch = (e: TouchEvent) => e.stopPropagation();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("touchstart", touch, { passive: true });
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("touchstart", touch); };
  }, []);
  return (
    <div ref={box} className="relative cursor-ew-resize select-none" style={{ touchAction: "pan-y" }} role="slider" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} tabIndex={0}
      onKeyDown={(e) => { if (e.key === "ArrowRight") setV((x) => clamp(x + 0.1)); if (e.key === "ArrowLeft") setV((x) => clamp(x - 0.1)); }}>
      {children(v)}
      <span aria-hidden className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_10px_rgba(0,0,0,.35)]" style={{ left: `${v * 100}%` }} />
      <span aria-hidden className="absolute top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-sm font-bold text-[var(--green-700)] shadow-lg" style={{ left: `clamp(24px, ${v * 100}%, calc(100% - 24px))` }}>‹ ›</span>
    </div>
  );
}

export type PhotoCfg = { src: string; after: string; alt: string; x: number; y: number; lx: number; ly: number; pin: string; done: string };

/* reveal 0 = before, 1 = after (wipe left to right). arrow 0..1 draws the pointer from the label to the spot. */
export function Photo({ c, tags, reveal, arrow, priority = false, line = true }: { c: PhotoCfg; tags: [string, string]; reveal: number; arrow: number; priority?: boolean; line?: boolean }) {
  const done = reveal > 0.98;
  const X = (c.x / 100) * 160, Y = (c.y / 100) * 90, LX = (c.lx / 100) * 160, LY = (c.ly / 100) * 90;
  const dx = X - LX, dy = Y - LY, len = Math.hypot(dx, dy), ex = X - (dx / len) * 6, ey = Y - (dy / len) * 6;
  const head = Math.atan2(ey - LY, ex - LX);
  const ah = (a: number) => `${ex - 3.2 * Math.cos(head + a)},${ey - 3.2 * Math.sin(head + a)}`;
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[1.75rem] bg-[var(--green-100)]">
      <img src={c.src} alt={`${c.alt}: ${tags[0]}`} draggable={false} className="absolute inset-0 h-full w-full object-cover" loading={priority ? "eager" : "lazy"} />
      <img src={c.after} alt={`${c.alt}: ${tags[1]}`} draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - reveal * 100}% 0 0)`, transition: line ? "clip-path .18s ease-out" : "none" }} loading="lazy" />
      {line && reveal > 0.01 && reveal < 0.99 && <span aria-hidden className="absolute inset-y-0 w-[3px] bg-white shadow-[0_0_12px_rgba(0,0,0,.35)]" style={{ left: `calc(${reveal * 100}% - 1.5px)`, transition: "left .18s ease-out" }} />}
      <svg aria-hidden viewBox="0 0 160 90" className="pointer-events-none absolute inset-0 h-full w-full" style={{ opacity: arrow > 0 ? 1 : 0, transition: "opacity .3s" }}>
        <line x1={LX} y1={LY} x2={LX + (ex - LX) * arrow} y2={LY + (ey - LY) * arrow} stroke="white" strokeWidth="0.9" strokeLinecap="round" />
        {arrow > 0.95 && <polyline points={`${ah(0.5)} ${ex},${ey} ${ah(-0.5)}`} fill="none" stroke="white" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />}
        <circle cx={X} cy={Y} r={5.5} fill="none" stroke={done ? "var(--green-500)" : "white"} strokeWidth="0.8" strokeDasharray="2 1.4" style={{ opacity: arrow > 0.95 ? 1 : 0, transition: "opacity .3s, stroke .3s" }} />
      </svg>
      <span className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold shadow-md md:text-sm ${done ? "bg-[var(--green-500)] text-white" : "bg-white text-[var(--ink)]"}`} style={{ left: `${c.lx}%`, top: `${c.ly}%`, opacity: arrow > 0 ? 1 : 0, transition: "opacity .3s, background-color .3s" }}>
        {done ? c.done : c.pin}
      </span>
      <span className="absolute right-3 top-3 rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">{done ? tags[1] : tags[0]}</span>
    </div>
  );
}

export type CompareItem = PhotoCfg & { tab: string; name: string; d: string; cta: ReactNode };
export type CompareCopy = { eyebrow: string; h: string; sub: string; subM: string; before: string; after: string; drag: string; prev: string; next: string; note: string };

export default function ScrollCompare({ lang, items, t, foot }: { lang: Lang; items: CompareItem[]; t: CompareCopy; foot?: ReactNode }) {
  const { sec, p, jump } = useStickyProgress(items.length);
  const i = Math.floor(p), f = p - i;
  const arrow = arrowAt(f), reveal = revealAt(f);
  const tags: [string, string] = [t.before, t.after];
  const num = (k: number) => (lang === "bn" ? toBn(k) : String(k));
  const head = (sub: string) => (
    <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
      <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
      <h2 className="font-display mt-3 text-4xl text-[var(--ink)] md:text-5xl">{t.h}</h2>
      <p className="mt-3 max-w-2xl text-[var(--ink-60)]">{sub}</p>
    </div>
  );
  return (
    <>
      <section className="bg-[var(--cream)] py-16 md:hidden">
        {head(t.subM)}
        <AutoScroller className="mt-8" interval={5000} labels={[t.prev, t.next]} rowClassName="gap-4 px-4">
          {items.map((c) => (
            <article key={c.src} className="w-[86vw] shrink-0 snap-start">
              <DragBox label={t.drag}>{(v) => <Photo c={c} tags={tags} reveal={v} arrow={1} line={false} />}</DragBox>
              <p className="mt-2 text-xs text-[var(--ink-60)]">{t.note}</p>
              <p className="mt-3 text-sm font-semibold text-[var(--green-700)]">{c.tab}</p>
              <h3 className="font-display mt-1 text-2xl text-[var(--ink)]" lang="en">{c.name}</h3>
              <p className="mt-2 text-[var(--ink-60)]">{c.d}</p>
              <div className="mt-4">{c.cta}</div>
            </article>
          ))}
        </AutoScroller>
        {foot && <div className="mx-auto mt-6 max-w-7xl px-4 text-sm text-[var(--ink-60)]">{foot}</div>}
      </section>

      <section ref={sec} className="relative hidden bg-[var(--cream)] md:block" style={{ height: `${items.length * 240 + 40}vh` }}>
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pb-4 pt-20">
          {head(t.sub)}
          <div className="mx-auto mt-6 grid w-full max-w-7xl grid-cols-[minmax(0,4fr)_minmax(0,8fr)] items-center gap-10 px-8">
            <div className="relative min-h-[20rem]">
              {items.map((c, k) => (
                <div key={c.src} aria-hidden={k !== i} className="absolute inset-0 transition-all duration-500" style={{ opacity: k === i ? 1 : 0, transform: `translateY(${k === i ? 0 : k < i ? -24 : 24}px)`, pointerEvents: k === i ? "auto" : "none" }}>
                  <p className="font-display text-6xl leading-none text-[var(--green-500)]">{c.tab}</p>
                  <h3 className="font-display mt-3 text-3xl text-[var(--ink)]" lang="en">{c.name}</h3>
                  <p className="mt-3 max-w-md text-lg text-[var(--ink-60)]">{c.d}</p>
                  <div className="mt-5">{c.cta}</div>
                  {foot && <div className="mt-4 text-sm text-[var(--ink-60)]">{foot}</div>}
                </div>
              ))}
            </div>
            <div>
              <div className="relative aspect-[16/9]">
                {items.map((c, k) => (
                  <div key={c.src} className="absolute inset-0 transition-opacity duration-500" style={{ opacity: k === i ? 1 : 0 }}>
                    <Photo c={c} tags={tags} reveal={k === i ? reveal : k < i ? 1 : 0} arrow={k === i ? arrow : 0} priority={k === 0} />
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2">
                {items.map((c, k) => (
                  <button key={c.src} type="button" onClick={() => jump(k)} className={`h-10 rounded-full px-4 text-sm font-semibold transition-colors ${k === i ? "bg-[var(--green-500)] text-white" : "bg-white text-[var(--ink-60)] hover:text-[var(--ink)]"}`}>{c.tab}</button>
                ))}
                <span className="ml-auto text-right text-xs text-[var(--ink-60)]">{t.note} <span className="ml-2 text-sm">{num(i + 1)} / {num(items.length)}</span></span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
