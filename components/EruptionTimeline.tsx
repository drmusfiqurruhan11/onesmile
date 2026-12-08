"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { toBn } from "@/lib/copy";
import { bookingLink, BOOKING_ATTRS } from "@/lib/site";
import AutoScroller from "./AutoScroller";

/* "When do baby teeth come in?" on the approved sticky-scroll pattern (CavityClasses).
   Laptop: section sticks; each scroll step is one age. The mouth is drawn in SVG, so no photos.
   Animation: new teeth pop in with a green pulse, the next teeth wait as dashed outlines,
   the age and tooth count change with a slide, and a progress bar fills across the ages.
   Phone: swipe cards, each card animates its own new teeth when it comes into view.
   Ages are the usual ranges; every child is different. Dr. Ruhan to confirm the tips. */

// One side of the upper arch, front to back: central, lateral, canine, 1st molar, 2nd molar, 6-year molar.
// x = distance from the midline, y = depth, r = size. The lower arch is the mirror image.
const POS = [
  { x: 8, y: 26, rx: 6, ry: 5 },
  { x: 21, y: 31, rx: 5.2, ry: 4.6 },
  { x: 32, y: 40, rx: 5, ry: 5 },
  { x: 40, y: 53, rx: 7, ry: 6.5 },
  { x: 45, y: 68, rx: 7.8, ry: 7 },
  { x: 48, y: 85, rx: 8.6, ry: 7.6 },
];

const STAGES = [
  { has: [0], en: { age: "6–12 months", name: "The first teeth", d: "The front teeth come first, usually the bottom two. When the first tooth shows, it is time for a first check-up." }, bn: { age: "৬–১২ মাস", name: "প্রথম দাঁত", d: "সামনের দাঁত আগে ওঠে, সাধারণত নিচের দুটো। প্রথম দাঁত দেখা দিলেই একবার চেক-আপ করিয়ে নিন।" } },
  { has: [0, 1], en: { age: "9–16 months", name: "Side front teeth", d: "Clean them twice a day with a soft brush and a tiny smear of toothpaste." }, bn: { age: "৯–১৬ মাস", name: "পাশের সামনের দাঁত", d: "দিনে দুবার নরম ব্রাশে, চালের দানার মতো একটুখানি পেস্ট দিয়ে পরিষ্কার করুন।" } },
  { has: [0, 1, 3], en: { age: "13–19 months", name: "First back teeth", d: "The first molars. Gums can feel sore for a few days. A clean, cool teether helps." }, bn: { age: "১৩–১৯ মাস", name: "প্রথম মাড়ির দাঁত", d: "প্রথম পেছনের দাঁত। কয়েক দিন মাড়ি ব্যথা করতে পারে। পরিষ্কার, ঠান্ডা teether দিলে আরাম পায়।" } },
  { has: [0, 1, 3, 2], en: { age: "16–23 months", name: "The pointed teeth", d: "The canines fill the gaps. Try not to put your child to sleep with a milk bottle." }, bn: { age: "১৬–২৩ মাস", name: "চোখা দাঁত", d: "ফাঁকা জায়গায় চোখা দাঁত ওঠে। দুধের বোতল মুখে নিয়ে ঘুম পাড়াবেন না।" } },
  { has: [0, 1, 2, 3, 4], en: { age: "2–3 years", name: "All 20 baby teeth", d: "The last back teeth complete the set. They hold the space for the adult teeth, so they are worth saving." }, bn: { age: "২–৩ বছর", name: "২০টি দুধ দাঁত পুরো", d: "শেষ মাড়ির দাঁত উঠে সেট পুরো হয়। এরা বড় দাঁতের জায়গা ধরে রাখে, তাই বাঁচানো দরকার।" } },
  { has: [0, 1, 2, 3, 4, 5], en: { age: "About 6 years", name: "First adult molars", d: "They come in behind the baby teeth, without any tooth falling out, so many parents miss them. They stay for life." }, bn: { age: "৬ বছরের দিকে", name: "প্রথম স্থায়ী মাড়ির দাঁত", d: "দুধ দাঁতের পেছনে ওঠে, কোনো দাঁত না পড়েই। তাই অনেকে টেরই পান না। এই দাঁত সারাজীবন থাকে।" } },
];

const T = {
  en: { eyebrow: "BABY TEETH TIMELINE", h: "When do the teeth come in?", sub: "Scroll through the ages to see which teeth come in when.", subM: "Swipe through the ages to see which teeth come in when.", up: "Upper", low: "Lower", count: (n: string) => `${n} baby teeth`, plus: (n: string) => `${n} adult molars`, adult: "Adult tooth", fresh: "New now", next: "Coming next", note: "Usual ages. Every child is a little different.", ask: "Ask about my child", topic: "Children's Dentistry", prev: "Previous", nextBtn: "Next" },
  bn: { eyebrow: "দুধ দাঁতের সময়সূচি", h: "কোন দাঁত কবে ওঠে?", sub: "স্ক্রল করে দেখুন, কোন বয়সে কোন দাঁত ওঠে।", subM: "সোয়াইপ করে দেখুন, কোন বয়সে কোন দাঁত ওঠে।", up: "উপরে", low: "নিচে", count: (n: string) => `${n}টি দুধ দাঁত`, plus: (n: string) => `${n}টি স্থায়ী মাড়ির দাঁত`, adult: "স্থায়ী দাঁত", fresh: "এখন উঠছে", next: "এরপর উঠবে", note: "সাধারণ বয়স দেওয়া। প্রতিটি শিশু একটু আলাদা।", ask: "বাচ্চার দাঁত নিয়ে জানতে চাই", topic: "শিশুদের দন্ত চিকিৎসা", prev: "আগের", nextBtn: "পরের" },
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const babyCount = (k: number) => STAGES[k].has.filter((i) => i < 5).length * 4;

/* The mouth. `k` = stage, `play` changes to replay the pop animation. */
function Mouth({ k, lang, play }: { k: number; lang: Lang; play: number }) {
  const t = T[lang];
  const has = STAGES[k].has;
  const prev = k ? STAGES[k - 1].has : [];
  const next = k < STAGES.length - 1 ? STAGES[k + 1].has : [];
  const arch = (lower: boolean) => {
    const Y = (y: number) => (lower ? 224 - y : y);
    const d = `M ${100 - 52} ${Y(92)} C ${100 - 50} ${Y(40)}, ${100 - 30} ${Y(20)}, 100 ${Y(20)} C ${100 + 30} ${Y(20)}, ${100 + 50} ${Y(40)}, ${100 + 52} ${Y(92)}`;
    return (
      <g key={lower ? "l" : "u"}>
        <path d={d} fill="none" stroke="var(--green-100)" strokeWidth="20" strokeLinecap="round" />
        {POS.map((p, i) =>
          [-1, 1].map((s) => {
            const cx = 100 + s * p.x, cy = Y(p.y);
            const on = has.includes(i), isNew = on && !prev.includes(i), soon = !on && next.includes(i);
            const adult = i === 5;
            if (!on && !soon) return null;
            return (
              <g key={`${i}${s}${lower}`}>
                {isNew && <ellipse key={`g${play}`} cx={cx} cy={cy} rx={p.rx + 3} ry={p.ry + 3} fill="none" stroke={adult ? "var(--plum-600)" : "var(--green-500)"} strokeWidth="1.4" className="et-ring" />}
                <ellipse key={`t${play}${on}`} cx={cx} cy={cy} rx={p.rx} ry={p.ry}
                  fill={on ? "white" : "none"} stroke={on ? (adult ? "var(--plum-600)" : isNew ? "var(--green-500)" : "var(--ink-60)") : "var(--ink-60)"}
                  strokeWidth={on ? 1.2 : 0.8} strokeDasharray={soon ? "2 1.6" : undefined} opacity={soon ? 0.55 : 1}
                  className={isNew ? "et-pop" : soon ? "et-wait" : undefined} style={isNew ? { animationDelay: `${(i % 3) * 90 + (s > 0 ? 60 : 0)}ms` } : undefined} />
              </g>
            );
          })
        )}
      </g>
    );
  };
  return (
    <div className="relative rounded-[1.75rem] bg-white p-3 shadow-[0_20px_60px_-30px_rgba(0,0,0,.25)] md:p-6">
      <svg viewBox="0 0 200 224" className="mx-auto block w-full" style={{ maxWidth: "min(19rem, 44svh)" }} role="img" aria-label={`${STAGES[k][lang].age}: ${STAGES[k][lang].name}`}>
        {arch(false)}
        {arch(true)}
        <text x="100" y="105" textAnchor="middle" fontSize="7" fill="var(--ink-60)" letterSpacing="1">{t.up.toUpperCase()}</text>
        <text x="100" y="124" textAnchor="middle" fontSize="7" fill="var(--ink-60)" letterSpacing="1">{t.low.toUpperCase()}</text>
      </svg>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[var(--ink-60)]">
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-full border-2 border-[var(--green-500)] bg-white" />{t.fresh}</span>
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-full border border-dashed border-[var(--ink-60)]" />{t.next}</span>
        {k === STAGES.length - 1 && <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-full border-2 border-[var(--plum-600)] bg-white" />{t.adult}</span>}
      </div>
    </div>
  );
}

const STYLE = `
.et-pop{transform-box:fill-box;transform-origin:center;animation:etPop .6s cubic-bezier(.34,1.56,.64,1) both}
@keyframes etPop{0%{transform:scale(0);opacity:0}100%{transform:scale(1);opacity:1}}
.et-ring{transform-box:fill-box;transform-origin:center;animation:etRing 1.6s ease-out .3s infinite}
@keyframes etRing{0%{transform:scale(.8);opacity:.9}100%{transform:scale(1.5);opacity:0}}
.et-wait{animation:etWait 2.4s ease-in-out infinite}
@keyframes etWait{0%,100%{opacity:.25}50%{opacity:.6}}
@media (prefers-reduced-motion: reduce){.et-pop,.et-ring,.et-wait{animation:none!important}}
`;

function MobileCard({ k, lang }: { k: number; lang: Lang }) {
  const st = STAGES[k][lang];
  const t = T[lang];
  const ref = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(0);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setPlay((x) => x + 1); }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const n = (v: number) => (lang === "bn" ? toBn(v) : String(v));
  return (
    <article ref={ref} className="w-[86vw] shrink-0 snap-start">
      <Mouth k={k} lang={lang} play={play} />
      <p className="mt-4 text-sm font-semibold text-[var(--green-700)]">{st.age} · {t.count(n(babyCount(k)))}</p>
      <h3 className="font-display mt-1 text-2xl text-[var(--ink)]">{st.name}</h3>
      <p className="mt-2 text-[var(--ink-60)]">{st.d}</p>
    </article>
  );
}

export default function EruptionTimeline({ lang }: { lang: Lang }) {
  const t = T[lang];
  const sec = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  const n = (v: number) => (lang === "bn" ? toBn(v) : String(v));

  useEffect(() => {
    const onScroll = () => {
      const el = sec.current;
      if (!el || window.innerWidth < 768) return;
      const span = el.offsetHeight - window.innerHeight;
      setP(clamp(-el.getBoundingClientRect().top / span) * STAGES.length * 0.9999);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  const i = Math.floor(p);
  const jump = (k: number) => {
    const el = sec.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (span * (k + 0.3)) / STAGES.length, behavior: "smooth" });
  };
  const cta = <a href={bookingLink(lang, t.topic)} {...BOOKING_ATTRS} className="inline-block rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-[var(--green-700)]">{t.ask}</a>;

  const head = (sub: string) => (
    <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
      <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
      <h2 className="font-display mt-3 text-4xl text-[var(--ink)] md:text-5xl">{t.h}</h2>
      <p className="mt-3 max-w-2xl text-[var(--ink-60)]">{sub}</p>
    </div>
  );

  return (
    <>
      <style>{STYLE}</style>
      {/* Phone */}
      <section className="bg-[var(--cream)] py-16 md:hidden">
        {head(t.subM)}
        <AutoScroller className="mt-8" interval={5000} labels={[t.prev, t.nextBtn]} rowClassName="gap-4 px-4">
          {STAGES.map((_, k) => <MobileCard key={k} k={k} lang={lang} />)}
        </AutoScroller>
        <div className="mt-6 px-4"><p className="mb-4 text-xs text-[var(--ink-60)]">{t.note}</p>{cta}</div>
      </section>

      {/* Laptop */}
      <section ref={sec} className="relative hidden bg-[var(--cream)] md:block" style={{ height: `${STAGES.length * 110 + 40}vh` }}>
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pb-4 pt-20">
          {head(t.sub)}
          <div className="mx-auto mt-5 grid w-full max-w-7xl items-center gap-10 px-8" style={{ gridTemplateColumns: "minmax(0,5fr) minmax(0,6fr)" }}>
            <div>
              <div className="grid">
                {STAGES.map((s, k) => (
                  <div key={k} aria-hidden={k !== i} className="transition-all duration-500" style={{ gridArea: "1 / 1", opacity: k === i ? 1 : 0, transform: `translateY(${k === i ? 0 : k < i ? -24 : 24}px)` }}>
                    <p className="font-display text-5xl leading-none text-[var(--green-500)]">{s[lang].age}</p>
                    <p className="mt-3 text-sm font-semibold text-[var(--plum-600)]">{t.count(n(babyCount(k)))}{k === STAGES.length - 1 ? ` + ${t.plus(n(4))}` : ""}</p>
                    <h3 className="font-display mt-1 text-4xl text-[var(--ink)]">{s[lang].name}</h3>
                    <p className="mt-3 max-w-md text-lg text-[var(--ink-60)]">{s[lang].d}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex items-center gap-4">{cta}<p className="max-w-[14rem] text-xs text-[var(--ink-60)]">{t.note}</p></div>
            </div>
            <div className="mx-auto w-full" style={{ maxWidth: "24rem" }}>
              <Mouth k={i} lang={lang} play={i} />
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white">
                <div className="h-full rounded-full bg-[var(--green-500)] transition-[width] duration-300" style={{ width: `${((p + 0.0001) / STAGES.length) * 100}%` }} />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {STAGES.map((s, k) => (
                  <button key={k} type="button" onClick={() => jump(k)} className={`h-8 rounded-full px-2.5 text-[11px] font-semibold transition-colors ${k === i ? "bg-[var(--green-500)] text-white" : "bg-white text-[var(--ink-60)] hover:text-[var(--ink)]"}`}>{s[lang].age}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
