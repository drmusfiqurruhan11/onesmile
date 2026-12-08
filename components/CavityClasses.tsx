"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { toBn } from "@/lib/copy";
import AutoScroller from "./AutoScroller";

/* G.V. Black cavity classes I–V with real-looking before/after photos.
   Laptop: section sticks; for each class, scrolling first draws an arrow to the cavity,
   then wipes the photo from "cavity" to "filled" (like the diastema slider), then moves on.
   Phone: swipeable cards, each with a drag slider for before/after.
   x/y  = lesion centre in the 16:9 photo (%), measured from the before/after pixel difference.
   lx/ly = where the arrow's label sits (%), chosen on a part of the photo with no lesion. */
const CLASSES = [
  { n: "I", x: 47, y: 50, lx: 14, ly: 14,
    en: { name: "Biting surface grooves", where: "Top of back teeth", d: "Decay starts in the deep pits and grooves on top of the back teeth, where food gets trapped." },
    bn: { name: "চিবানোর তলের খাঁজে", where: "পেছনের দাঁতের উপরের তল", d: "পেছনের দাঁতের উপরের গভীর খাঁজে খাবার আটকে থেকে ক্ষয় শুরু হয়।" } },
  { n: "II", x: 42, y: 55, lx: 18, ly: 14,
    en: { name: "Between back teeth", where: "Side of a back tooth", d: "Hidden where two back teeth touch. Often found on an X-ray before it starts to hurt." },
    bn: { name: "পেছনের দুই দাঁতের মাঝে", where: "পেছনের দাঁতের পাশের তল", d: "পেছনের দুই দাঁত যেখানে ছোঁয়, সেখানে লুকিয়ে থাকে। ব্যথা শুরুর আগে অনেক সময় এক্স-রেতে ধরা পড়ে।" } },
  { n: "III", x: 53, y: 50, lx: 74, ly: 88,
    en: { name: "Between front teeth", where: "Side of a front tooth", d: "On the side of a front tooth, where it touches its neighbour. The biting edge is still whole." },
    bn: { name: "সামনের দুই দাঁতের মাঝে", where: "সামনের দাঁতের পাশের তল", d: "সামনের দাঁতের পাশে, পাশের দাঁতের সাথে ছোঁয়ার জায়গায়। কামড়ের কিনারা তখনও অক্ষত।" } },
  { n: "IV", x: 27, y: 62, lx: 52, ly: 90,
    en: { name: "Front tooth corner", where: "Side + biting edge of a front tooth", d: "Side decay that has reached the biting edge, so a corner breaks away. We rebuild it in tooth-coloured composite." },
    bn: { name: "সামনের দাঁতের কোণা", where: "সামনের দাঁতের পাশ ও কামড়ের কিনারা", d: "পাশের ক্ষয় কামড়ের কিনারা পর্যন্ত পৌঁছে কোণা ভেঙে যায়। দাঁতের রঙের কম্পোজিট দিয়ে আবার গড়ে দেওয়া হয়।" } },
  { n: "V", x: 57, y: 62, lx: 24, ly: 90,
    en: { name: "At the gumline", where: "Neck of any tooth, just above the gum", d: "At the neck of the tooth just above the gum, from decay or hard brushing. Often sensitive to cold." },
    bn: { name: "মাড়ির কাছে, দাঁতের গোড়ায়", where: "যেকোনো দাঁতের গোড়া, মাড়ির ঠিক উপরে", d: "মাড়ির ঠিক উপরে দাঁতের গোড়ায়, ক্ষয় বা জোরে ব্রাশ করার ঘষায়। প্রায়ই ঠান্ডায় শিরশির করে।" } },
];
type C = (typeof CLASSES)[number];
const img = (c: C, after = false) => `/fillings/class${CLASSES.indexOf(c) + 1}${after ? "-after" : ""}.jpg`;

const T = {
  en: { eyebrow: "CAVITY CLASSES", h: "Where is the cavity?", sub: "Five places a cavity can form, following the G.V. Black classification. Scroll to see each one filled in the tooth's own colour.", subM: "Five places a cavity can form, following the G.V. Black classification. Drag the slider to see each one filled.", cls: "Class", cavity: "Cavity here", filled: "Filled, tooth-coloured", before: "Before", after: "After filling", prev: "Previous", next: "Next", where: "Where", drag: "Drag to compare before and after filling" },
  bn: { eyebrow: "ক্যাভিটির ধরন", h: "ক্যাভিটি কোথায়?", sub: "G.V. Black শ্রেণিবিভাগ অনুযায়ী ক্যাভিটি হওয়ার পাঁচটি জায়গা। স্ক্রল করে দেখুন, দাঁতের নিজের রঙে কীভাবে ভরাট হয়।", subM: "G.V. Black শ্রেণিবিভাগ অনুযায়ী ক্যাভিটি হওয়ার পাঁচটি জায়গা। স্লাইডার টেনে দেখুন, কীভাবে ভরাট হয়।", cls: "ক্লাস", cavity: "ক্যাভিটি এখানে", filled: "ভরাট হয়েছে, দাঁতের রঙে", before: "আগে", after: "ফিলিংয়ের পরে", prev: "আগের", next: "পরের", where: "কোথায়", drag: "আগে ও পরে তুলনা করতে টানুন" },
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/* Before/after photo. reveal 0 = cavity, 1 = filled (wipe from left to right).
   arrow 0..1 draws the pointer from the label to the cavity. */
function Photo({ c, lang, reveal, arrow, priority = false, line = true }: { c: C; lang: Lang; reveal: number; arrow: number; priority?: boolean; line?: boolean }) {
  const t = T[lang];
  const done = reveal > 0.98;
  const lbl = done ? t.filled : t.cavity;
  // Arrow: line from label point to just short of the cavity centre (16:9 viewBox 160x90).
  const X = (c.x / 100) * 160, Y = (c.y / 100) * 90, LX = (c.lx / 100) * 160, LY = (c.ly / 100) * 90;
  const dx = X - LX, dy = Y - LY, len = Math.hypot(dx, dy), ex = X - (dx / len) * 6, ey = Y - (dy / len) * 6;
  const head = Math.atan2(ey - LY, ex - LX);
  const ah = (a: number) => `${ex - 3.2 * Math.cos(head + a)},${ey - 3.2 * Math.sin(head + a)}`;
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[1.75rem] bg-[var(--green-100)]">
      <img src={img(c)} alt={`${t.cls} ${c.n}: ${c[lang].name} (${t.before})`} className="absolute inset-0 h-full w-full object-cover" loading={priority ? "eager" : "lazy"} />
      <img src={img(c, true)} alt={`${t.cls} ${c.n}: ${t.after}`} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - reveal * 100}% 0 0)`, transition: line ? "clip-path .18s ease-out" : "none" }} loading="lazy" />
      {line && reveal > 0.01 && reveal < 0.99 && <span aria-hidden className="absolute inset-y-0 w-[3px] bg-white shadow-[0_0_12px_rgba(0,0,0,.35)]" style={{ left: `calc(${reveal * 100}% - 1.5px)`, transition: "left .18s ease-out" }} />}

      <svg aria-hidden viewBox="0 0 160 90" className="pointer-events-none absolute inset-0 h-full w-full" style={{ opacity: arrow > 0 ? 1 : 0, transition: "opacity .3s" }}>
        <line x1={LX} y1={LY} x2={LX + (ex - LX) * arrow} y2={LY + (ey - LY) * arrow} stroke="white" strokeWidth="0.9" strokeLinecap="round" />
        {arrow > 0.95 && <polyline points={`${ah(0.5)} ${ex},${ey} ${ah(-0.5)}`} fill="none" stroke="white" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />}
        <circle cx={X} cy={Y} r={5.5} fill="none" stroke={done ? "var(--green-500)" : "white"} strokeWidth="0.8" strokeDasharray="2 1.4" style={{ opacity: arrow > 0.95 ? 1 : 0, transition: "opacity .3s, stroke .3s" }} />
      </svg>
      <span className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold shadow-md transition-colors md:text-sm ${done ? "bg-[var(--green-500)] text-white" : "bg-white text-[var(--ink)]"}`} style={{ left: `${c.lx}%`, top: `${c.ly}%`, opacity: arrow > 0 ? 1 : 0, transition: "opacity .3s, background-color .3s" }}>
        {lbl}
      </span>
      <span className="absolute right-3 top-3 rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">{done ? t.after : t.before}</span>
    </div>
  );
}

function MobileCard({ c, lang }: { c: C; lang: Lang }) {
  const t = T[lang];
  const [v, setV] = useState(0); // 0..1
  const box = useRef<HTMLDivElement>(null);
  // Drag anywhere on the photo. Native listeners so the carousel never sees the drag;
  // touch-action: pan-y keeps vertical page scrolling working.
  useEffect(() => {
    const el = box.current!;
    let on = false, raf = 0, last = 0;
    const at = (x: number) => { const r = el.getBoundingClientRect(); last = Math.min(1, Math.max(0, (x - r.left) / r.width)); if (!raf) raf = requestAnimationFrame(() => { raf = 0; setV(last); }); };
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
    <article className="w-[86vw] shrink-0 snap-start">
      <div ref={box} className="relative cursor-ew-resize select-none" style={{ touchAction: "pan-y" }} role="slider" aria-label={t.drag} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} tabIndex={0}
        onKeyDown={(e) => { if (e.key === "ArrowRight") setV((x) => Math.min(1, x + 0.1)); if (e.key === "ArrowLeft") setV((x) => Math.max(0, x - 0.1)); }}>
        <Photo c={c} lang={lang} reveal={v} arrow={1} line={false} />
        <span aria-hidden className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_10px_rgba(0,0,0,.35)]" style={{ left: `${v * 100}%` }} />
        <span aria-hidden className="absolute top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-sm font-bold text-[var(--green-700)] shadow-lg" style={{ left: `clamp(24px, ${v * 100}%, calc(100% - 24px))` }}>‹ ›</span>
      </div>
      <p className="mt-2 text-xs text-[var(--ink-60)]">{t.drag}</p>
      <p className="mt-3 text-sm font-semibold text-[var(--green-700)]">{t.cls} <span lang="en">{c.n}</span></p>
      <h3 className="font-display mt-1 text-2xl text-[var(--ink)]">{c[lang].name}</h3>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[var(--plum-600)]">{c[lang].where}</p>
      <p className="mt-2 text-[var(--ink-60)]">{c[lang].d}</p>
    </article>
  );
}

export default function CavityClasses({ lang }: { lang: Lang }) {
  const t = T[lang];
  const sec = useRef<HTMLElement>(null);
  const [p, setP] = useState(0); // 0..CLASSES.length
  const num = (k: number) => (lang === "bn" ? toBn(k) : String(k));

  useEffect(() => {
    const onScroll = () => {
      const el = sec.current;
      if (!el || window.innerWidth < 768) return;
      const span = el.offsetHeight - window.innerHeight;
      setP(clamp(-el.getBoundingClientRect().top / span) * CLASSES.length * 0.9999);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  const i = Math.floor(p);
  const f = p - i; // progress inside the current class
  const arrow = clamp((f - 0.04) / 0.14);  // 4–18%: arrow draws in, then ~20% to read
  const reveal = clamp((f - 0.38) / 0.3);  // 38–68%: wipe to "filled", then ~30% to read

  const jump = (k: number) => {
    const el = sec.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (span * (k + 0.3)) / CLASSES.length, behavior: "smooth" });
  };

  const head = (sub: string) => (
    <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
      <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
      <h2 className="font-display mt-3 text-4xl text-[var(--ink)] md:text-5xl">{t.h}</h2>
      <p className="mt-3 max-w-2xl text-[var(--ink-60)]">{sub}</p>
    </div>
  );

  return (
    <>
      {/* Phone */}
      <section className="bg-[var(--cream)] py-16 md:hidden">
        {head(t.subM)}
        <AutoScroller className="mt-8" interval={5000} labels={[t.prev, t.next]} rowClassName="gap-4 px-4">
          {CLASSES.map((c) => <MobileCard key={c.n} c={c} lang={lang} />)}
        </AutoScroller>
      </section>

      {/* Laptop: one class per frame, arrow then before → after */}
      <section ref={sec} className="relative hidden bg-[var(--cream)] md:block" style={{ height: `${CLASSES.length * 240 + 40}vh` }}>
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pb-4 pt-20">
          {head(t.sub)}
          <div className="mx-auto mt-6 grid w-full max-w-7xl grid-cols-[minmax(0,4fr)_minmax(0,8fr)] items-center gap-10 px-8">
            <div className="relative min-h-[18rem]">
              {CLASSES.map((c, k) => (
                <div key={c.n} aria-hidden={k !== i} className="absolute inset-0 transition-all duration-500" style={{ opacity: k === i ? 1 : 0, transform: `translateY(${k === i ? 0 : k < i ? -24 : 24}px)` }}>
                  <p className="font-display text-7xl leading-none text-[var(--green-500)]" lang="en">{c.n}</p>
                  <p className="mt-3 text-sm font-semibold text-[var(--green-700)]">{t.cls} <span lang="en">{c.n}</span></p>
                  <h3 className="font-display mt-1 text-4xl text-[var(--ink)]">{c[lang].name}</h3>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[var(--plum-600)]">{t.where}: {c[lang].where}</p>
                  <p className="mt-3 max-w-md text-lg text-[var(--ink-60)]">{c[lang].d}</p>
                </div>
              ))}
            </div>
            <div>
              <div className="relative aspect-[16/9]">
                {CLASSES.map((c, k) => (
                  <div key={c.n} className="absolute inset-0 transition-opacity duration-500" style={{ opacity: k === i ? 1 : 0 }}>
                    <Photo c={c} lang={lang} reveal={k === i ? reveal : k < i ? 1 : 0} arrow={k === i ? arrow : 0} priority={k === 0} />
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center gap-2">
                {CLASSES.map((c, k) => (
                  <button key={c.n} type="button" onClick={() => jump(k)} aria-label={`${t.cls} ${c.n}`} className={`h-10 rounded-full px-4 text-sm font-semibold transition-colors ${k === i ? "bg-[var(--green-500)] text-white" : "bg-white text-[var(--ink-60)] hover:text-[var(--ink)]"}`} lang="en">{c.n}</button>
                ))}
                <span className="ml-auto text-sm text-[var(--ink-60)]">{num(i + 1)} / {num(CLASSES.length)}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
