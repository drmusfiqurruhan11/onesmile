"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";

/* Crown | Bridge, 4 steps each, on one code-drawn diagram (same look as ImplantSteps).
   Laptop: steps left, diagram right, auto-advances. Phone: the diagram opens under the tapped step. */

const INK = "#3a3142", ENAMEL = "#fffdf8", DENTIN = "#f3ead8", BONE = "#efe8dc", BONE_DOT = "#ddd2bf",
  GUM = "#f2c9c4", PULP = "#ef9f97", GREEN = "#93B03C";

type Mode = "crown" | "bridge";
const T = {
  en: {
    eyebrow: "HOW IT WORKS", h: "Protect a tooth. Or fill a gap.", sub: "Usually two visits. Tap a step to see it.",
    tabs: { crown: "Crown (cap)", bridge: "Bridge" },
    crown: [
      ["A broken or weak tooth", "A crack, a big filling or a root canal leaves the tooth easy to break."],
      ["Gently shaped", "With numbing, a thin layer is trimmed so the cap fits over it."],
      ["Measured", "We take an exact measurement. You go home with a temporary cap."],
      ["Your new cap", "The custom cap is fixed on. It looks and bites like your own tooth."],
    ],
    bridge: [
      ["A gap", "A missing tooth lets the teeth beside it tilt and drift."],
      ["Both sides shaped", "The teeth on either side are trimmed, with numbing, to hold the bridge."],
      ["Measured", "We take an exact measurement. A temporary bridge covers the gap meanwhile."],
      ["Your new bridge", "One fixed piece: two caps and a new tooth in the middle. No removing."],
    ],
  },
  bn: {
    eyebrow: "কীভাবে হয়", h: "দাঁত বাঁচান, অথবা ফাঁক ভরান।", sub: "সাধারণত দুইবার আসতে হয়। ধাপে চাপুন, দেখুন।",
    tabs: { crown: "ক্রাউন (ক্যাপ)", bridge: "ব্রিজ" },
    crown: [
      ["ভাঙা বা দুর্বল দাঁত", "ফাটল, বড় ফিলিং বা রুট ক্যানালের পর দাঁত সহজে ভেঙে যায়।"],
      ["হালকা shape করা", "অবশ করে ওপরের পাতলা একটা স্তর কাটা হয়, যাতে ক্যাপ ঠিকমতো বসে।"],
      ["মাপ নেওয়া", "নিখুঁত মাপ নেওয়া হয়। বাড়ি যান অস্থায়ী ক্যাপ নিয়ে।"],
      ["নতুন ক্যাপ", "মাপমতো ক্যাপ বসিয়ে দেওয়া হয়। দেখতে আর কামড়ে নিজের দাঁতের মতো।"],
    ],
    bridge: [
      ["ফাঁকা জায়গা", "একটা দাঁত না থাকলে পাশের দাঁত হেলে সরে যায়।"],
      ["দুই পাশ shape করা", "অবশ করে দুই পাশের দাঁত একটু কাটা হয়, ব্রিজ ধরে রাখার জন্য।"],
      ["মাপ নেওয়া", "নিখুঁত মাপ নেওয়া হয়। মাঝে অস্থায়ী ব্রিজ ফাঁক ঢেকে রাখে।"],
      ["নতুন ব্রিজ", "একটাই স্থায়ী টুকরো: দুই পাশে ক্যাপ, মাঝে নতুন দাঁত। খুলতে হয় না।"],
    ],
  },
};

const CROWN = "M-28 112 L-30 70 C-30 50 -18 42 -8 46 C0 40 10 42 14 46 C24 42 34 50 30 70 L28 112 Z";
const BROKEN = "M-28 112 L-30 70 C-30 50 -18 42 -8 46 C-3 43 1 43 4 46 L9 61 L17 57 L21 71 L29 77 L28 112 Z";
const STUMP = "M-19 112 L-15 70 Q0 62 15 70 L19 112 Z";
const ROOT = "M-26 112 C-24 160 -16 210 -6 236 C-3 244 3 244 6 236 C16 210 24 160 26 112 Z";

/* one tooth: root always, top = full / broken / stump */
function Tooth({ x, top }: { x: number; top: "full" | "broken" | "stump" }) {
  const fade = (on: boolean) => ({ opacity: on ? 1 : 0, transition: "opacity .7s ease" });
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={ROOT} fill={DENTIN} stroke={INK} strokeWidth="2" />
      <path d="M0 118 C0 160 0 200 0 232" stroke={PULP} strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d={STUMP} fill={DENTIN} stroke={INK} strokeWidth="2" style={fade(top === "stump")} />
      <g style={fade(top === "full")}><path d={CROWN} fill={ENAMEL} stroke={INK} strokeWidth="2" /></g>
      <g style={fade(top === "broken")}>
        <path d={BROKEN} fill={ENAMEL} stroke={INK} strokeWidth="2" />
        <path d="M2 60 L-4 78 L0 92" stroke={INK} strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Diagram({ mode, s }: { mode: Mode; s: number }) {
  const ease = "transform .9s cubic-bezier(.2,.8,.2,1), opacity .6s ease";
  const drop = (on: boolean) => ({ transform: `translateY(${on ? 0 : -110}px)`, opacity: on ? 1 : 0, transition: ease });
  const bridge = mode === "bridge";
  const xs = bridge ? [40, 160] : [100];
  const top = (s === 0 ? (bridge ? "full" : "broken") : "stump") as "full" | "broken" | "stump";
  return (
    <svg viewBox="0 0 200 280" className="h-full w-full" role="img" aria-label={bridge ? "Dental bridge steps" : "Dental crown steps"}>
      <path d="M0 128 L200 128 L200 280 L0 280 Z" fill={BONE} stroke={INK} strokeWidth="1.5" />
      {[[20, 170], [44, 210], [150, 160], [178, 220], [30, 250], [168, 256], [70, 262], [130, 236], [100, 190], [120, 266]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="3" fill={BONE_DOT} />
      ))}
      {!bridge && <><Tooth x={36} top="full" /><Tooth x={164} top="full" /></>}
      {xs.map((x) => <Tooth key={x} x={x} top={top} />)}
      <path d="M0 112 Q50 104 100 112 Q150 104 200 112 L200 132 L0 132 Z" fill={GUM} stroke={INK} strokeWidth="1.5" />

      {/* step 3: measuring — green dashed outline of the future cap(s) + scan line */}
      <g style={{ opacity: s === 2 ? 1 : 0, transition: "opacity .5s" }}>
        {(bridge ? [40, 100, 160] : [100]).map((x) => (
          <path key={x} d={CROWN} transform={`translate(${x} 0)`} fill="none" stroke={GREEN} strokeWidth="2" strokeDasharray="5 4" />
        ))}
        <rect className="cs-scan" x={bridge ? 8 : 66} width={bridge ? 184 : 68} y="40" height="3" rx="1.5" fill={GREEN} />
      </g>

      {/* step 4: cap / bridge drops on */}
      <g style={drop(s === 3)}>
        {(bridge ? [40, 100, 160] : [100]).map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d={CROWN} fill={ENAMEL} stroke={GREEN} strokeWidth="2.5" />
            <path d="M-14 58 Q-6 52 0 56" stroke={DENTIN} strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <g style={{ opacity: s === 3 ? 1 : 0, transition: "opacity .5s .7s" }}>
        <circle cx={bridge ? 100 : 150} cy="24" r="13" fill={GREEN} />
        <path d={`M${bridge ? 94 : 144} 24 L${bridge ? 98.5 : 148.5} 28.5 L${bridge ? 107 : 157} 19.5`} stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

const CSS = `
@keyframes csScan{0%{transform:translateY(0)}50%{transform:translateY(68px)}100%{transform:translateY(0)}}
.cs-scan{animation:csScan 2.2s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.cs-scan{animation:none}}
`;

export default function CrownSteps({ lang }: { lang: Lang }) {
  const t = T[lang];
  const [mode, setMode] = useState<Mode>("crown");
  const [s, setS] = useState(0);
  const hold = useRef(false);
  const root = useRef<HTMLElement>(null);
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const el = root.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!vis || !window.matchMedia("(min-width: 768px)").matches) return;
    const id = setInterval(() => { if (!hold.current) setS((x) => (x + 1) % 4); }, 3500);
    return () => clearInterval(id);
  }, [vis]);

  const pick = (k: number) => { hold.current = true; setS(k); };
  const switchMode = (m: Mode) => { setMode(m); setS(0); };
  const box = (max: number) => ({ maxWidth: max, aspectRatio: "200/280" });

  return (
    <section ref={root} className="bg-white px-4 py-16 md:px-8 md:py-24">
      <style>{CSS}</style>
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
        <h2 className="font-display mt-3 text-4xl text-[var(--ink)] md:text-5xl">{t.h}</h2>
        <p className="mt-3 max-w-2xl text-[var(--ink-60)]">{t.sub}</p>
        <div className="mt-6 inline-flex rounded-full p-1" style={{ background: "var(--green-100)" }} role="tablist">
          {(["crown", "bridge"] as Mode[]).map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => switchMode(m)}
              className="rounded-full px-5 py-2 text-sm font-semibold transition-colors"
              style={{ background: mode === m ? "var(--green-500)" : "transparent", color: mode === m ? "white" : "var(--plum-700)" }}>
              {t.tabs[m]}
            </button>
          ))}
        </div>
        <div className="mt-8 grid items-start gap-6 md:grid-cols-2 md:gap-10">
          <div className="hidden rounded-[2rem] p-6 md:order-2 md:block" style={{ background: "var(--cream)" }}>
            <div className="mx-auto w-full" style={box(300)}><Diagram mode={mode} s={s} /></div>
          </div>
          <ol className="space-y-2 md:order-1">
            {t[mode].map(([name, line], k) => (
              <li key={k}>
                <button type="button" onClick={() => pick(k)} aria-pressed={k === s}
                  className="w-full rounded-2xl border px-5 py-4 text-left transition-colors"
                  style={{ borderColor: k === s ? "var(--green-500)" : "rgba(43,36,51,.12)", background: k === s ? "var(--green-100)" : "white" }}>
                  <span className="flex items-center gap-3">
                    <span className="grid shrink-0 place-items-center rounded-full text-xs font-bold"
                      style={{ width: 28, height: 28, background: k === s ? "var(--green-500)" : "var(--green-100)", color: k === s ? "white" : "var(--plum-700)" }}>{lang === "bn" ? "১২৩৪"[k] : k + 1}</span>
                    <span className="font-semibold text-[var(--ink)]">{name}</span>
                  </span>
                  {k === s && <span className="mt-2 block pl-10 text-sm text-[var(--ink-60)]">{line}</span>}
                </button>
                {k === s && (
                  <div className="mt-2 rounded-[1.5rem] p-4 md:hidden" style={{ background: "var(--cream)" }}>
                    <div className="mx-auto w-full" style={box(200)}><Diagram mode={mode} s={s} /></div>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
