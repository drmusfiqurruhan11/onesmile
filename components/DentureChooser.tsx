"use client";
import { useState } from "react";
import Link from "next/link";
import { lp, type Lang } from "@/lib/i18n";
import { toBn } from "@/lib/copy";
import { bookingLink, BOOKING_ATTRS } from "@/lib/site";
import AutoScroller from "./AutoScroller";
import { DragBox, arrowAt, revealAt, useStickyProgress } from "./ScrollCompare";

/* "How many teeth are missing?" on the approved scroll pattern: a code-drawn lower arch (occlusal view),
   one case per frame; the arrow finds the gap, then scrolling settles the denture in. Type is a toggle.
   Phone: AutoScroller cards, drag the round handle to seat the denture. */

const INK = "#3a3142", ENAMEL = "#fffdf8", GUM = "#f2c9c4", TI = "#8d939b", GREEN = "#93B03C", BASE = "#e58f9b", FLEX = "#efa9b5";

type Count = "one" | "few" | "all";
type Kind = "regular" | "flexible" | "implant";
type Copy = { name: string; line: string };

const T: Record<Lang, {
  eyebrow: string; h: string; sub: string; subM: string; pin: string; done: string; drag: string; prev: string; next: string; q1: string; q2: string; ask: string; more: string; implantNote: string;
  counts: Record<Count, string>; kinds: Record<Kind, string>; res: Record<string, Copy>; implants: string; crowns: string; topic: string;
}> = {
  en: {
    eyebrow: "FIND YOUR DENTURE", h: "How many teeth are missing?", sub: "Scroll to watch the denture go in. Pick a type under the picture.", subM: "Swipe to your case, then drag the handle.", pin: "Teeth missing", done: "Denture in place", drag: "Drag to place the denture", prev: "Previous", next: "Next",
    q1: "Teeth missing", q2: "Type", ask: "Ask about this denture", more: "Want teeth that never come out?",
    implantNote: "Your dentist decides how many implants you need.",
    counts: { one: "One", few: "Several", all: "All of them" },
    kinds: { regular: "Regular", flexible: "Flexible", implant: "Implant-supported" },
    res: {
      "one-regular": { name: "Single-Unit Denture", line: "One tooth on a small gum-coloured base. It clips on, and you take it out to clean." },
      "one-flexible": { name: "Flexible Denture", line: "Soft and bendy, with gum-coloured clips, so no metal shows." },
      "few-regular": { name: "Partial Denture", line: "Several teeth on one base, held by small clips on the teeth you still have." },
      "few-flexible": { name: "Flexible Denture", line: "Soft and comfortable on the gums. The clips are gum-coloured, so no metal shows." },
      "all-regular": { name: "Full Denture", line: "A complete row of teeth that rests on your gums, made to your own mouth." },
      "all-flexible": { name: "Full Denture, Flexible", line: "A complete row of teeth on a softer, bendy base." },
      "all-implant": { name: "Implant-Supported Denture", line: "A full denture locked onto implants in the jaw, so it does not move when you eat or talk." },
    },
    implants: "Dental Implants", crowns: "Crowns & Bridges", topic: "Dentures",
  },
  bn: {
    eyebrow: "আপনার ডেনচার", h: "কয়টা দাঁত নেই?", sub: "স্ক্রল করে দেখুন ডেনচার কীভাবে বসে। ধরন বাছুন ছবির নিচে।", subM: "সোয়াইপ করে আপনারটা বেছে নিন, তারপর handle টানুন।", pin: "দাঁত নেই", done: "ডেনচার বসেছে", drag: "টেনে ডেনচার বসান", prev: "আগের", next: "পরের",
    q1: "কয়টা দাঁত নেই", q2: "ধরন", ask: "এই ডেনচার নিয়ে জানতে চাই", more: "এমন দাঁত চান, যা খুলতে হবে না?",
    implantNote: "কয়টা ইমপ্লান্ট লাগবে, ডাক্তার দেখে বলবেন।",
    counts: { one: "একটা", few: "কয়েকটা", all: "সবগুলো" },
    kinds: { regular: "সাধারণ", flexible: "Flexible", implant: "ইমপ্লান্টে আটকানো" },
    res: {
      "one-regular": { name: "Single-Unit Denture", line: "ছোট একটা বেসে একটা দাঁত। ক্লিপে আটকে থাকে, পরিষ্কারের সময় খুলে নেবেন।" },
      "one-flexible": { name: "Flexible Denture", line: "নরম, বাঁকানো যায়। ক্লিপও মাড়ির রঙের, তাই মেটাল দেখা যায় না।" },
      "few-regular": { name: "Partial Denture", line: "একটা বেসে কয়েকটা দাঁত। আপনার যে দাঁতগুলো আছে, সেগুলোতে ছোট ক্লিপে আটকে থাকে।" },
      "few-flexible": { name: "Flexible Denture", line: "মাড়িতে নরম, আরামের। ক্লিপও মাড়ির রঙের, তাই মেটাল দেখা যায় না।" },
      "all-regular": { name: "Full Denture", line: "পুরো এক পাটি দাঁত। আপনার মুখের মাপে বানানো, মাড়ির ওপর বসে থাকে।" },
      "all-flexible": { name: "Full Denture, Flexible", line: "পুরো এক পাটি দাঁত, নরম আর বাঁকানো যায় এমন বেসে।" },
      "all-implant": { name: "Implant-Supported Denture", line: "পুরো ডেনচার চোয়ালের ইমপ্লান্টে আটকে থাকে। খাওয়া বা কথা বলার সময় নড়ে না।" },
    },
    implants: "ডেন্টাল ইমপ্লান্ট", crowns: "ক্রাউন ও ব্রিজ", topic: "ডেনচার",
  },
};

/* Lower arch as half an ellipse, walked from the left back molar to the right back molar. */
const CX = 150, CY = 150, RX = 95, RY = 120;
const W = [26, 28, 21, 21, 20, 18, 17, 17, 18, 20, 21, 21, 28, 26];
const D = [24, 24, 20, 20, 18, 13, 12, 12, 13, 18, 20, 20, 24, 24];
const r2 = (n: number) => Math.round(n * 100) / 100;
const pt = (t: number, inset = 0) => ({ x: r2(CX + (RX - inset) * Math.cos(t)), y: r2(CY - (RY - inset) * Math.sin(t)) });

const TEETH = (() => {
  const N = 3000, ts: number[] = [], s: number[] = [0];
  for (let i = 0; i <= N; i++) ts.push(Math.PI * (1 - i / N));
  for (let i = 1; i <= N; i++) { const a = pt(ts[i - 1]), b = pt(ts[i]); s.push(s[i - 1] + Math.hypot(b.x - a.x, b.y - a.y)); }
  const tAt = (d: number) => { let i = s.findIndex((v) => v >= d); if (i < 0) i = N; return ts[i]; };
  let d = 5;
  return W.map((w, k) => {
    const from = tAt(d), mid = tAt(d + w / 2), to = tAt(d + w);
    d += w + 2;
    const a = pt(mid + 0.01), b = pt(mid - 0.01);
    return { ...pt(mid), rot: r2((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI), w, h: D[k], from, to, mid };
  });
})();

const arc = (from: number, to: number, inset = 0) => {
  const a = pt(from, inset), b = pt(to, inset);
  return `M${a.x} ${a.y} A${RX - inset} ${RY - inset} 0 0 1 ${b.x} ${b.y}`;
};

const MISSING: Record<Count, number[]> = { one: [12], few: [0, 1, 2, 11, 12, 13], all: TEETH.map((_, i) => i) };
const IMPLANTS = [2, 5, 8, 11];

function ToothShape({ k, fill, dashed }: { k: number; fill: string; dashed?: boolean }) {
  const t = TEETH[k];
  return (
    <g transform={`translate(${t.x} ${t.y}) rotate(${t.rot})`}>
      <rect x={-t.w / 2} y={-t.h / 2} width={t.w} height={t.h} rx={k === 6 || k === 7 || k === 5 || k === 8 ? 4 : 7}
        fill={fill} stroke={INK} strokeWidth={dashed ? 1 : 1.5} strokeDasharray={dashed ? "3 3" : undefined} opacity={dashed ? 0.55 : 1} />
      {!dashed && t.w >= 26 && <path d={`M${-t.w / 2 + 6} 0 H${t.w / 2 - 6} M0 ${-t.h / 2 + 5} V${t.h / 2 - 5}`} stroke={INK} strokeWidth="1" opacity=".3" strokeLinecap="round" />}
      {!dashed && t.w >= 20 && t.w < 26 && <path d={`M${-t.w / 2 + 5} 0 H${t.w / 2 - 5}`} stroke={INK} strokeWidth="1" opacity=".3" strokeLinecap="round" />}
    </g>
  );
}

function Clasp({ k, flexible }: { k: number; flexible: boolean }) {
  const t = TEETH[k], x = t.w / 2 + 1, y = t.h / 2 + 3;
  return (
    <g transform={`translate(${t.x} ${t.y}) rotate(${t.rot})`}>
      <path d={`M${-x} 3 Q${-x} ${-y} 0 ${-y} Q${x} ${-y} ${x} 3`} fill="none" stroke={flexible ? FLEX : TI} strokeWidth={flexible ? 5 : 2.4} strokeLinecap="round" />
    </g>
  );
}

const TARGET: Record<Count, number> = { one: 12, few: 12, all: 3 };

/* placed 0..1 seats the denture; arrow 0..1 draws the pointer from the middle of the arch to the gap. */
function Arch({ count, kind, placed, arrow, pin, done, smooth = true }: { count: Count; kind: Kind; placed: number; arrow: number; pin: string; done: string; smooth?: boolean }) {
  const miss = MISSING[count], flexible = kind === "flexible", base = flexible ? FLEX : BASE;
  const present = TEETH.map((_, i) => i).filter((i) => !miss.includes(i));
  const clasps = count === "all" ? [] : present.filter((i) => miss.includes(i - 1) || miss.includes(i + 1));
  const groups = miss.reduce<number[][]>((g, i) => { const l = g[g.length - 1]; if (l && l[l.length - 1] === i - 1) l.push(i); else g.push([i]); return g; }, []);
  const first = Math.max(0, miss[0] - 1), last = Math.min(13, miss[miss.length - 1] + 1);
  const seated = placed > 0.98;
  const tg = TEETH[TARGET[count]], LX = 150, LY = 112, dx = tg.x - LX, dy = tg.y - LY, len = Math.hypot(dx, dy), ex = tg.x - (dx / len) * 16, ey = tg.y - (dy / len) * 16;
  return (
    <div className="relative h-full w-full">
      <svg viewBox="0 0 300 200" className="h-full w-full overflow-visible" role="img" aria-label="Lower jaw seen from above, with a denture">
        <path d={arc(Math.PI, 0)} fill="none" stroke={INK} strokeWidth="42" strokeLinecap="round" />
        <path d={arc(Math.PI, 0)} fill="none" stroke={GUM} strokeWidth="39" strokeLinecap="round" />
        {present.map((i) => <ToothShape key={i} k={i} fill={ENAMEL} />)}
        {miss.map((i) => <ToothShape key={i} k={i} fill="none" dashed />)}
        <g style={{ opacity: Math.min(1, placed * 2.5), transform: `translateY(${(1 - placed) * -26}px)`, transition: smooth ? "transform .18s ease-out, opacity .18s ease-out" : "none" }}>
          {count === "all"
            ? <path d={arc(Math.PI, 0)} fill="none" stroke={base} strokeWidth="39" strokeLinecap="round" />
            : <>
                <path d={arc(TEETH[first].mid, TEETH[last].mid, 25)} fill="none" stroke={base} strokeWidth="10" strokeLinecap="round" />
                {groups.map((g) => <path key={g[0]} d={arc(TEETH[g[0]].from, TEETH[g[g.length - 1]].to)} fill="none" stroke={base} strokeWidth="38" />)}
                {clasps.map((i) => <Clasp key={i} k={i} flexible={flexible} />)}
              </>}
          {miss.map((i) => <ToothShape key={i} k={i} fill={ENAMEL} />)}
        </g>
        {count === "all" && kind === "implant" && IMPLANTS.map((i) => (
          <g key={i} transform={`translate(${TEETH[i].x} ${TEETH[i].y})`} style={{ opacity: placed, transition: "opacity .18s" }}>
            <circle r="8" fill={GREEN} />
            <circle r="4" fill={TI} stroke={INK} strokeWidth="1" />
          </g>
        ))}
        <line x1={LX} y1={LY} x2={LX + (ex - LX) * arrow} y2={LY + (ey - LY) * arrow} stroke={INK} strokeWidth="1.6" strokeLinecap="round" style={{ opacity: arrow > 0 && !seated ? 1 : 0, transition: "opacity .3s" }} />
      </svg>
      <span className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold shadow-md md:text-sm ${seated ? "bg-[var(--green-500)] text-white" : "bg-white text-[var(--ink)]"}`} style={{ top: "60%", opacity: arrow > 0 ? 1 : 0, transition: "opacity .3s, background-color .3s" }}>{seated ? done : pin}</span>
    </div>
  );
}

const COUNTS: Count[] = ["one", "few", "all"];
const effective = (c: Count, k: Kind): Kind => (c !== "all" && k === "implant" ? "regular" : k);
const kindsFor = (c: Count): Kind[] => (c === "all" ? ["regular", "flexible", "implant"] : ["regular", "flexible"]);
const pill = (on: boolean) => `rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${on ? "border-[var(--green-500)] bg-[var(--green-500)] text-white" : "border-[var(--ink)]/15 bg-white text-[var(--ink)] hover:border-[var(--green-500)]"}`;

function Cta({ lang, name }: { lang: Lang; name: string }) {
  const t = T[lang];
  return <a href={bookingLink(lang, t.topic, [name])} {...BOOKING_ATTRS} className="inline-block rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.ask}</a>;
}

function Links({ lang }: { lang: Lang }) {
  const t = T[lang];
  return <>{t.more}{" "}<Link href={lp(lang, "/services/dental-implants")} className="font-semibold text-[var(--green-700)] hover:underline">{t.implants}</Link>{" · "}<Link href={lp(lang, "/services/crowns-bridges")} className="font-semibold text-[var(--green-700)] hover:underline">{t.crowns}</Link></>;
}

function MobileCard({ c, lang }: { c: Count; lang: Lang }) {
  const t = T[lang];
  const [picked, setPicked] = useState<Kind>("regular");
  const kind = effective(c, picked), res = t.res[`${c}-${kind}`];
  return (
    <article className="w-[86vw] shrink-0 snap-start">
      <div className="rounded-[1.75rem] bg-white p-4">
        <DragBox label={t.drag}>{(v) => <div style={{ aspectRatio: "300/200" }}><Arch count={c} kind={kind} placed={v} arrow={1} pin={t.pin} done={t.done} smooth={false} /></div>}</DragBox>
      </div>
      <p className="mt-2 text-xs text-[var(--ink-60)]">{t.drag}</p>
      <p className="mt-3 text-sm font-semibold text-[var(--green-700)]">{t.q1}: {t.counts[c]}</p>
      <h3 className="font-display mt-1 text-2xl text-[var(--ink)]" lang="en">{res.name}</h3>
      <div className="mt-3 flex flex-wrap gap-2">{kindsFor(c).map((k) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => setPicked(k)} className={pill(k === kind)}>{t.kinds[k]}</button>)}</div>
      <p className="mt-3 text-[var(--ink-60)]">{res.line}</p>
      {kind === "implant" && <p className="mt-2 text-sm text-[var(--ink-60)]">{t.implantNote}</p>}
      <div className="mt-4"><Cta lang={lang} name={res.name} /></div>
    </article>
  );
}

export default function DentureChooser({ lang }: { lang: Lang }) {
  const t = T[lang];
  const [picked, setPicked] = useState<Kind>("regular");
  const { sec, p, jump } = useStickyProgress(COUNTS.length);
  const i = Math.floor(p), f = p - i, arrow = arrowAt(f), placed = revealAt(f);
  const num = (k: number) => (lang === "bn" ? toBn(k) : String(k));
  const cur = COUNTS[i], curKind = effective(cur, picked);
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
        <AutoScroller className="mt-8" interval={6000} labels={[t.prev, t.next]} rowClassName="gap-4 px-4">
          {COUNTS.map((c) => <MobileCard key={c} c={c} lang={lang} />)}
        </AutoScroller>
        <p className="mt-6 px-4 text-sm text-[var(--ink-60)]"><Links lang={lang} /></p>
      </section>

      <section ref={sec} className="relative hidden bg-[var(--cream)] md:block" style={{ height: `${COUNTS.length * 240 + 40}vh` }}>
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pb-4 pt-20">
          {head(t.sub)}
          <div className="mx-auto mt-5 grid w-full max-w-7xl grid-cols-[minmax(0,4fr)_minmax(0,8fr)] items-center gap-10 px-8">
            <div className="relative min-h-[20rem]">
              {COUNTS.map((c, k) => {
                const res = t.res[`${c}-${effective(c, picked)}`];
                return (
                  <div key={c} aria-hidden={k !== i} className="absolute inset-0 transition-all duration-500" style={{ opacity: k === i ? 1 : 0, transform: `translateY(${k === i ? 0 : k < i ? -24 : 24}px)`, pointerEvents: k === i ? "auto" : "none" }}>
                    <p className="font-display text-6xl leading-none text-[var(--green-500)]">{t.counts[c]}</p>
                    <h3 className="font-display mt-3 text-3xl text-[var(--ink)]" lang="en">{res.name}</h3>
                    <p className="mt-3 max-w-md text-lg text-[var(--ink-60)]">{res.line}</p>
                    {effective(c, picked) === "implant" && <p className="mt-2 text-sm text-[var(--ink-60)]">{t.implantNote}</p>}
                    <div className="mt-5"><Cta lang={lang} name={res.name} /></div>
                    <p className="mt-4 text-sm text-[var(--ink-60)]"><Links lang={lang} /></p>
                  </div>
                );
              })}
            </div>
            <div>
              <div className="relative overflow-hidden rounded-[1.75rem] bg-white" style={{ height: "calc(100svh - 22rem)" }}>
                {COUNTS.map((c, k) => (
                  <div key={c} className="absolute inset-4 transition-opacity duration-500" style={{ opacity: k === i ? 1 : 0 }}>
                    <Arch count={c} kind={effective(c, picked)} placed={k === i ? placed : k < i ? 1 : 0} arrow={k === i ? arrow : 0} pin={t.pin} done={t.done} />
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2">
                {COUNTS.map((c, k) => <button key={c} type="button" onClick={() => jump(k)} className={`h-10 rounded-full px-4 text-sm font-semibold transition-colors ${k === i ? "bg-[var(--green-500)] text-white" : "bg-white text-[var(--ink-60)] hover:text-[var(--ink)]"}`}>{t.counts[c]}</button>)}
                <span className="ml-auto text-sm text-[var(--ink-60)]">{num(i + 1)} / {num(COUNTS.length)}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-sm font-semibold text-[var(--ink)]">{t.q2}</span>
                {kindsFor(cur).map((k) => <button key={k} type="button" aria-pressed={k === curKind} onClick={() => setPicked(k)} className={pill(k === curKind)}>{t.kinds[k]}</button>)}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
