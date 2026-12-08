"use client";
import { useEffect, useId, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import AutoScroller from "./AutoScroller";

/* Six root-canal treatments explained with looping SVG animations (code-drawn, so the anatomy stays correct).
   Each scene is a small story with step captions: problem → what we do → sealed ✓.
   Anatomy: enamel cap, dentin, pink pulp + canals, gum, bone with texture, dark lesion at the root tip.
   Green = cleaned & sealed (brand), rust = infection, grey = old filling / broken file.
   Laptop: list on the left, big diagram on the right, auto-advances (pauses on hover/click).
   Phone: swipeable cards, each with its own looping diagram. */

const INK = "#3a3142", ENAMEL = "#fffdf8", DENTIN = "#f3ead8", PULP = "#ef9f97", PULP_SICK = "#c9634f", INF = "#a8442f",
  OLD = "#9b9b9b", FILL = "#93B03C", BONE = "#efe8dc", GUM = "#f2c9c4";

const TWO_ROOTS = "M38 62 C36 40 52 30 66 34 C76 26 88 30 100 34 C112 30 124 26 134 34 C148 30 164 40 162 62 L158 112 C156 140 152 190 142 228 C138 244 130 252 126 246 C120 226 116 180 106 146 C103 140 97 140 94 146 C84 180 80 226 74 246 C70 252 62 246 58 228 C48 190 44 140 42 112 Z";
const ONE_ROOT = "M44 62 C42 40 58 30 70 34 C82 28 92 32 100 34 C108 32 118 28 130 34 C142 30 158 40 156 62 L152 112 C148 150 126 210 110 242 C106 252 94 252 90 242 C74 210 52 150 48 112 Z";
// Inner dentin line of the crown: inside is dentin, the band outside is enamel.
const DENTIN_TWO = "M46 64 C45 46 58 40 68 42 C78 36 90 39 100 42 C110 39 122 36 132 42 C142 40 155 46 154 64 L151 114 Q100 108 49 114 Z";
const DENTIN_ONE = "M52 64 C51 46 62 40 72 42 C84 37 92 40 100 42 C108 40 116 37 128 42 C138 40 149 46 148 64 L145 114 Q100 108 55 114 Z";
const CHAMBER = "M70 74 Q70 62 82 62 L118 62 Q130 62 130 74 L128 100 Q126 108 116 108 L84 108 Q74 108 72 100 Z";
const CANAL = {
  single: "M100 106 C100 160 100 210 100 244",
  m: "M82 106 C78 150 70 200 66 240",
  d: "M118 106 C122 150 130 200 134 238",
  ml: "M90 106 C88 150 78 200 71 238",
  mb2: "M76 106 C68 150 58 200 62 234",
};
const CAP = "M86 37 Q100 33 114 37 L116 62 L84 62 Z"; // access cavity, filled at the end

/* Shows one caption at a time, switching at the given millisecond marks. */
function useStep(times: number[]) {
  const [s, setS] = useState(0);
  useEffect(() => {
    const ids = times.map((t, i) => setTimeout(() => setS(i), t));
    return () => ids.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [times.join(",")]);
  return s;
}

function Stage({ steps, times, children }: { steps: string[]; times: number[]; children: React.ReactNode }) {
  const s = useStep(times);
  const last = s === steps.length - 1;
  return (
    <div className="flex h-full w-full flex-col">
      <div className="min-h-0 flex-1">{children}</div>
      <div className="pointer-events-none mt-2 flex justify-center">
        <span key={s} className="rc-cap rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm md:text-sm"
          style={{ background: last ? FILL : "white", color: last ? "white" : INK }}>
          <span className="mr-1.5 opacity-60">{s + 1}/{steps.length} ·</span>{steps[s]}
        </span>
      </div>
    </div>
  );
}

function Base({ one = false, sick = true, lesions = [] as [number, number, number][], children }: { one?: boolean; sick?: boolean; lesions?: [number, number, number][]; children?: React.ReactNode }) {
  const body = one ? ONE_ROOT : TWO_ROOTS;
  const canals = one ? [CANAL.single] : [CANAL.m, CANAL.d];
  const u = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 200 270" className="h-full w-full" aria-hidden>
      <defs>
        <pattern id={`b${u}`} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r="1.6" fill="#ddd2c0" /><circle cx="10" cy="10" r="1.1" fill="#e3d9c9" />
        </pattern>
        <clipPath id={`c${u}`}><path d={body} /></clipPath>
      </defs>
      {/* bone with spongy texture, gum on top */}
      <rect x="0" y="128" width="200" height="142" fill={BONE} />
      <rect x="0" y="128" width="200" height="142" fill={`url(#b${u})`} />
      <path d="M0 104 Q28 98 52 108 L50 134 Q25 128 0 134 Z M200 104 Q172 98 148 108 L150 134 Q175 128 200 134 Z" fill={GUM} />
      {/* infection lesions at the root tips (drawn under the tooth) */}
      {lesions.map(([x, y, r], i) => (
        <g key={i} className="rc-heal">
          <circle cx={x} cy={y} r={r + 6} fill={INF} opacity=".18" />
          <circle cx={x} cy={y} r={r} fill={INF} opacity=".75" />
        </g>
      ))}
      {/* tooth: enamel outside, dentin inside */}
      <path d={body} fill={ENAMEL} stroke={INK} strokeWidth="1.4" />
      <g clipPath={`url(#c${u})`}>
        <path d={one ? DENTIN_ONE : DENTIN_TWO} fill={DENTIN} />
        <rect x="0" y="110" width="200" height="160" fill={DENTIN} />
      </g>
      <path d={body} fill="none" stroke={INK} strokeWidth="1.4" />
      {/* living pulp: chamber + canals */}
      <path d={CHAMBER} fill={sick ? PULP_SICK : PULP} />
      {canals.map((c) => <path key={c} d={c} fill="none" stroke={sick ? PULP_SICK : PULP} strokeWidth="5" strokeLinecap="round" />)}
      {children}
    </svg>
  );
}

const Draw = ({ d, color = FILL, w = 5, delay = 0, dur = 1.4 }: { d: string; color?: string; w?: number; delay?: number; dur?: number }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" className="rc-draw" style={{ animationDelay: `${delay}s`, animationDuration: `${dur}s` }} />
);
const Seal = ({ at }: { at: number }) => (
  <>
    <path d={CHAMBER} fill={FILL} className="rc-fade" style={{ animationDelay: `${at}s` }} />
    <path d={CAP} fill={FILL} stroke="#7d9732" strokeWidth="1" className="rc-fade" style={{ animationDelay: `${at + 0.4}s` }} />
  </>
);
/* A tiny file going down a canal while it is cleaned. */
const File = ({ x1, y1, x2, y2, delay = 0 }: { x1: number; y1: number; x2: number; y2: number; delay?: number }) => (
  <g className="rc-file" style={{ animationDelay: `${delay}s`, ["--fx" as string]: `${x2 - x1}px`, ["--fy" as string]: `${y2 - y1}px` }}>
    <line x1={x1} y1={y1 - 34} x2={x1} y2={y1} stroke="#8a8f96" strokeWidth="2" />
    <rect x={x1 - 4} y={y1 - 46} width="8" height="12" rx="2" fill={FILL} />
  </g>
);

type SceneP = { lang: Lang };

function SceneCanals({ lang }: SceneP) {
  const [n, setN] = useState(2);
  useEffect(() => { const id = setInterval(() => setN((x) => (x % 3) + 1), 6000); return () => clearInterval(id); }, []);
  const paths = n === 1 ? [CANAL.single] : n === 2 ? [CANAL.m, CANAL.d] : [CANAL.m, CANAL.ml, CANAL.d];
  const steps = lang === "bn" ? ["ভেতরে ইনফেকশন", `${n}টা ক্যানাল পরিষ্কার`, "সিল হয়েছে ✓"] : ["Infected inside", `${n} canal${n > 1 ? "s" : ""} cleaned`, "Sealed ✓"];
  return (
    <div className="relative h-full w-full" key={n}>
      <Stage steps={steps} times={[0, 1200, 3400]}>
        <Base one={n === 1} lesions={n === 1 ? [[100, 254, 10]] : [[66, 252, 10]]}>
          {n === 3 && <path d={CANAL.ml} fill="none" stroke={PULP_SICK} strokeWidth="5" strokeLinecap="round" />}
          <File x1={n === 1 ? 100 : 82} y1={106} x2={n === 1 ? 100 : 70} y2={222} delay={1} />
          {paths.map((p, i) => <Draw key={p} d={p} delay={1.2 + 0.3 * i} />)}
          <Seal at={3.2} />
        </Base>
      </Stage>
      <div className="absolute right-1 top-1 flex gap-1">
        {[1, 2, 3].map((k) => (
          <button key={k} type="button" onClick={() => setN(k)} className="h-7 w-7 rounded-full text-xs font-bold shadow-sm" style={{ background: n === k ? FILL : "white", color: n === k ? "white" : INK }}>{k}</button>
        ))}
      </div>
    </div>
  );
}

const SceneComplex = ({ lang }: SceneP) => (
  <Stage steps={lang === "bn" ? ["৩টা ক্যানাল পরিষ্কার", "লুকানো ৪র্থ ক্যানাল!", "সবগুলো সিল ✓"] : ["3 canals cleaned", "Hidden 4th canal found!", "All sealed ✓"]} times={[0, 1900, 3800]}>
    <Base lesions={[[64, 246, 9]]}>
      <path d={CANAL.ml} fill="none" stroke={PULP_SICK} strokeWidth="5" strokeLinecap="round" />
      <path d={CANAL.mb2} fill="none" stroke={PULP_SICK} strokeWidth="3" strokeLinecap="round" opacity=".55" />
      {[CANAL.m, CANAL.ml, CANAL.d].map((p, i) => <Draw key={p} d={p} delay={0.2 * i} />)}
      <circle cx="66" cy="170" r="17" fill="none" stroke={FILL} strokeWidth="2.5" strokeDasharray="4 3" className="rc-pulse" />
      <Draw d={CANAL.mb2} w={3.5} delay={2.4} />
      <Seal at={3.6} />
    </Base>
  </Stage>
);

function SceneMicroscope({ lang }: SceneP) {
  const u = useId().replace(/:/g, "");
  return (
    <Stage steps={lang === "bn" ? ["খালি চোখে", "মাইক্রোস্কোপে ২০× বড়", "ছোট্ট ক্যানালও দেখা যায় ✓"] : ["To the naked eye", "Microscope: 20× bigger", "Even tiny canals seen ✓"]} times={[0, 1300, 3300]}>
      <svg viewBox="0 0 200 270" className="h-full w-full" aria-hidden>
        <defs><clipPath id={`l${u}`}><circle cx="74" cy="168" r="36" /></clipPath></defs>
        <g>
          <rect x="0" y="120" width="200" height="150" fill={BONE} />
          <path d={TWO_ROOTS} fill={DENTIN} stroke={INK} strokeWidth="1.4" />
          <path d={CHAMBER} fill={PULP} />
          {[CANAL.m, CANAL.d].map((p) => <path key={p} d={p} fill="none" stroke={PULP} strokeWidth="4" strokeLinecap="round" />)}
        </g>
        <g clipPath={`url(#l${u})`} className="rc-lensin">
          <rect x="0" y="0" width="200" height="270" fill={BONE} />
          <g className="rc-zoom">
            <path d={TWO_ROOTS} fill={DENTIN} stroke={INK} strokeWidth=".8" />
            {[CANAL.m, CANAL.d].map((p) => <path key={p} d={p} fill="none" stroke={PULP} strokeWidth="3" strokeLinecap="round" />)}
            <path d={CANAL.ml} fill="none" stroke={FILL} strokeWidth="1.6" strokeLinecap="round" />
            <path d={CANAL.mb2} fill="none" stroke={FILL} strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </g>
        <g className="rc-lensin">
          <circle cx="74" cy="168" r="36" fill="none" stroke={INK} strokeWidth="4" />
          <circle className="rc-lens" cx="74" cy="168" r="40" fill="none" stroke={FILL} strokeWidth="2" opacity=".7" />
        </g>
      </svg>
    </Stage>
  );
}

const SceneReRct = ({ lang }: SceneP) => (
  <Stage steps={lang === "bn" ? ["পুরোনো ফিলিং, আগায় ইনফেকশন", "পুরোনো ফিলিং বের করা", "আবার পরিষ্কার ও সিল", "ইনফেকশন সেরে যায় ✓"] : ["Old filling, infection at tip", "Old filling removed", "Cleaned & resealed", "Infection heals ✓"]} times={[0, 1300, 2900, 4300]}>
    <Base sick={false} lesions={[[66, 252, 12], [134, 250, 8]]}>
      <path d={CHAMBER} fill={OLD} className="rc-out" />
      {[CANAL.m, CANAL.d].map((p) => <path key={"o" + p} d={p} fill="none" stroke={OLD} strokeWidth="5" strokeLinecap="round" strokeDasharray="400" className="rc-undraw" />)}
      {[CANAL.m, CANAL.d].map((p, i) => <Draw key={p} d={p} delay={2.8 + 0.2 * i} />)}
      <Seal at={3.9} />
    </Base>
  </Stage>
);

const SceneBypass = ({ lang }: SceneP) => (
  <Stage steps={lang === "bn" ? ["ভাঙা যন্ত্র ক্যানাল আটকে রেখেছে", "পাশ দিয়ে পথ", "পুরো ক্যানাল সিল ✓"] : ["Broken file blocks the canal", "A path around it", "Full canal sealed ✓"]} times={[0, 1500, 3600]}>
    <Base lesions={[[66, 252, 10]]}>
      <Draw d={CANAL.d} delay={0.3} />
      <path d="M78 146 C90 168 84 194 70 210" fill="none" stroke={FILL} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 3" className="rc-fade" style={{ animationDelay: "1.5s" }} />
      <Draw d={CANAL.m} delay={2.4} />
      {/* broken file stays, drawn on top so it is clearly visible */}
      <g>
        <line x1="76" y1="160" x2="70" y2="196" stroke="#4a4f56" strokeWidth="5" strokeLinecap="round" />
        <line x1="76" y1="160" x2="70" y2="196" stroke="#c4c8cd" strokeWidth="1.4" strokeDasharray="2 3" />
      </g>
      <Seal at={3.6} />
    </Base>
  </Stage>
);

const SceneApico = ({ lang }: SceneP) => (
  <Stage steps={lang === "bn" ? ["শিকড়ের আগায় ইনফেকশন", "আগাটুকু কেটে পরিষ্কার", "নিচ থেকে সিল ✓"] : ["Infection at the root tip", "Tip removed & cleaned", "Sealed from the end ✓"]} times={[0, 1600, 3300]}>
    <Base one sick={false} lesions={[[100, 256, 14]]}>
      <path d={CANAL.single} fill="none" stroke={FILL} strokeWidth="5" strokeLinecap="round" />
      <path d={CHAMBER} fill={FILL} />
      <path d={CAP} fill={FILL} />
      <line x1="80" y1="230" x2="120" y2="230" stroke={INK} strokeWidth="1.5" strokeDasharray="3 3" className="rc-fade" style={{ animationDelay: ".9s" }} />
      <path d="M84 230 L116 230 L110 244 Q100 252 90 244 Z" fill={DENTIN} stroke={INK} strokeWidth="1.2" className="rc-cut" />
      <rect x="93" y="227" width="14" height="7" rx="2" fill={FILL} stroke="#7d9732" className="rc-fade" style={{ animationDelay: "3.2s" }} />
    </Base>
  </Stage>
);

const ITEMS = [
  { key: "std", Scene: SceneCanals,
    en: { name: "Root canal (1, 2 or 3 canals)", line: "Infection cleaned out of each canal, then sealed. Planned for how many canals your tooth has.", tag: "Most common" },
    bn: { name: "সাধারণ রুট ক্যানাল (১, ২ বা ৩টা ক্যানাল)", line: "প্রতিটা ক্যানাল থেকে ইনফেকশন পরিষ্কার করে সিল করি। দাঁতে কয়টা ক্যানাল, সেভাবে পরিকল্পনা।", tag: "সবচেয়ে বেশি হয়" } },
  { key: "cx", Scene: SceneComplex,
    en: { name: "Complex root canal (4+ canals)", line: "Some back teeth hide an extra canal. We find it, so no infection is left behind.", tag: "Extra canal found" },
    bn: { name: "জটিল রুট ক্যানাল (৪ বা বেশি ক্যানাল)", line: "কিছু পেছনের দাঁতে একটা বাড়তি ক্যানাল লুকিয়ে থাকে। সেটাও খুঁজে বের করি, তাই ইনফেকশন থেকে যায় না।", tag: "বাড়তি ক্যানাল" } },
  { key: "adv", Scene: SceneMicroscope,
    en: { name: "Advanced endodontic therapy", line: "Difficult cases done under the microscope, magnified up to 20×.", tag: "Under microscope" },
    bn: { name: "অ্যাডভান্সড এন্ডোডন্টিক থেরাপি", line: "কঠিন কেস মাইক্রোস্কোপে, ২০ গুণ পর্যন্ত বড় করে দেখে করা হয়।", tag: "মাইক্রোস্কোপে" } },
  { key: "re", Scene: SceneReRct,
    en: { name: "Re-RCT (redo a root canal)", line: "An old root canal still hurting? We remove the old filling, clean again and re-seal.", tag: "Old RCT fixed" },
    bn: { name: "Re-RCT (আবার রুট ক্যানাল)", line: "আগের রুট ক্যানাল এখনো ব্যথা দিচ্ছে? পুরোনো ফিলিং বের করে আবার পরিষ্কার করে সিল করি।", tag: "আগেরটা ঠিক করা" } },
  { key: "by", Scene: SceneBypass,
    en: { name: "Bypass + re-endodontic treatment", line: "A canal blocked by a broken instrument? We go around it, then clean and seal the full canal.", tag: "Blocked canal" },
    bn: { name: "বাইপাস + রি-এন্ডো", line: "ক্যানালে ভাঙা যন্ত্র আটকে আছে? পাশ দিয়ে পথ করে পুরো ক্যানাল পরিষ্কার আর সিল করি।", tag: "আটকানো ক্যানাল" } },
  { key: "ap", Scene: SceneApico,
    en: { name: "Apicoectomy + AET", line: "Infection that stays at the root tip: a small procedure cleans the tip and seals it from the end.", tag: "Root-tip care" },
    bn: { name: "এপিকোএক্টমি + AET", line: "শিকড়ের আগায় ইনফেকশন থেকে গেলে, ছোট একটা প্রসিডিওরে আগাটুকু পরিষ্কার করে সিল করি।", tag: "শিকড়ের আগা" } },
];

const T = {
  en: { eyebrow: "TREATMENTS", h: "Which root canal do you need?", sub: "Six ways we save a tooth. Your dentist chooses after an X-ray and check-up.", legend: ["Infection", "Cleaned & sealed", "Old filling"], prev: "Previous", next: "Next" },
  bn: { eyebrow: "চিকিৎসার ধরন", h: "আপনার কোন রুট ক্যানাল লাগবে?", sub: "দাঁত বাঁচানোর ছয়টা উপায়। এক্স-রে আর পরীক্ষার পর ডাক্তার ঠিক করে দেবেন।", legend: ["ইনফেকশন", "পরিষ্কার ও সিল", "পুরোনো ফিলিং"], prev: "আগের", next: "পরের" },
};

const CSS = `
.rc-draw{stroke-dasharray:400;stroke-dashoffset:400;animation-name:rcDraw;animation-timing-function:ease-out;animation-fill-mode:forwards}
.rc-undraw{stroke-dashoffset:0;animation:rcUndraw 1.3s ease-in 1.3s forwards}
.rc-out{animation:rcOut .8s ease-in 1.3s forwards}
.rc-fade{opacity:0;animation:rcFade .6s ease-out forwards}
.rc-heal{transform-box:fill-box;transform-origin:center;animation:rcHeal 1.6s ease-out 4.2s forwards}
.rc-cut{transform-box:fill-box;animation:rcCut 1s ease-in 1.6s forwards}
.rc-pulse{transform-box:fill-box;transform-origin:center;opacity:0;animation:rcPulseIn 1.6s ease-in-out 1.9s 1 forwards}
.rc-file{opacity:0;animation:rcFile 2s ease-in-out forwards}
.rc-cap{animation:rcCapIn .35s ease-out both}
.rc-lensin{opacity:0;animation:rcFade .6s ease-out 1.2s forwards}
.rc-lens{transform-box:fill-box;transform-origin:center;animation:rcLensPulse 2.4s ease-in-out 1.8s infinite}
.rc-zoom{transform-origin:74px 168px;transform:scale(2)}
@keyframes rcDraw{to{stroke-dashoffset:0}}
@keyframes rcUndraw{to{stroke-dashoffset:-400}}
@keyframes rcOut{to{opacity:0}}
@keyframes rcFade{to{opacity:1}}
@keyframes rcHeal{to{opacity:0;transform:scale(.3)}}
@keyframes rcCut{to{opacity:0;transform:translateY(14px) rotate(8deg)}}
@keyframes rcPulseIn{0%{opacity:0;transform:scale(.6)}30%{opacity:1;transform:scale(1.2)}60%{transform:scale(1)}100%{opacity:1;transform:scale(1)}}
@keyframes rcFile{0%{opacity:0;transform:translate(0,0)}15%{opacity:1}45%{transform:translate(var(--fx),var(--fy))}75%{opacity:1;transform:translate(0,0)}100%{opacity:0}}
@keyframes rcCapIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes rcLensPulse{0%,100%{opacity:1}50%{opacity:.55}}
@media (prefers-reduced-motion: reduce){.rc-draw{stroke-dashoffset:0;animation:none}.rc-undraw,.rc-heal,.rc-cut,.rc-out,.rc-file{animation:none;opacity:0}.rc-fade,.rc-lensin,.rc-pulse{opacity:1;animation:none}.rc-lens{animation:none}}
`;

function Legend({ lang }: { lang: Lang }) {
  const l = T[lang].legend;
  return (
    <div className="flex flex-wrap gap-4 text-xs font-semibold text-[var(--ink-60)]">
      {[INF, FILL, OLD].map((c, i) => <span key={i} className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full" style={{ background: c }} />{l[i]}</span>)}
    </div>
  );
}

/* Phone cards: restart a card's animation each time it scrolls into view. */
function Replay({ children }: { children: (k: number) => React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setK((x) => x + 1); }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className="h-full w-full">{children(k)}</div>;
}

export default function RootCanalTreatments({ lang }: { lang: Lang }) {
  const t = T[lang];
  const [i, setI] = useState(0);
  const [run, setRun] = useState(0); // restarts the active animation
  const hold = useRef(false);
  useEffect(() => {
    const id = setInterval(() => { if (!hold.current) { setI((x) => (x + 1) % ITEMS.length); setRun((r) => r + 1); } }, 7000);
    return () => clearInterval(id);
  }, []);
  const pick = (k: number) => { setI(k); setRun((r) => r + 1); };
  const A = ITEMS[i];

  return (
    <section className="bg-white px-4 py-16 md:px-8 md:py-24">
      <style>{CSS}</style>
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
        <h2 className="font-display mt-3 text-4xl text-[var(--ink)] md:text-5xl">{t.h}</h2>
        <p className="mt-3 max-w-2xl text-[var(--ink-60)]">{t.sub}</p>

        {/* Laptop */}
        <div className="mt-10 hidden gap-8 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" onMouseEnter={() => (hold.current = true)} onMouseLeave={() => (hold.current = false)}>
          <ul className="space-y-2">
            {ITEMS.map((it, k) => (
              <li key={it.key}>
                <button type="button" onClick={() => pick(k)} aria-pressed={k === i}
                  className="w-full rounded-2xl border px-5 py-4 text-left transition-colors"
                  style={{ borderColor: k === i ? "var(--green-500)" : "rgba(43,36,51,.12)", background: k === i ? "var(--green-100)" : "white" }}>
                  <span className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-[var(--ink)]">{it[lang].name}</span>
                    <span className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: k === i ? "var(--green-500)" : "var(--green-100)", color: k === i ? "white" : "var(--green-700)" }}>{it[lang].tag}</span>
                  </span>
                  {k === i && <span className="mt-2 block text-sm text-[var(--ink-60)]">{it[lang].line}</span>}
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-col rounded-[2rem] p-6" style={{ background: "var(--cream)" }}>
            <div className="mx-auto aspect-[200/280] w-full max-w-[22rem]" key={`${A.key}-${run}`}><A.Scene lang={lang} /></div>
            <div className="mt-4"><Legend lang={lang} /></div>
          </div>
        </div>

        {/* Phone */}
        <div className="md:hidden">
          <div className="mt-6"><Legend lang={lang} /></div>
          <AutoScroller className="mt-6" interval={7000} labels={[t.prev, t.next]} rowClassName="-mx-4 gap-4 px-4">
            {ITEMS.map((it) => (
              <article key={it.key} className="w-[82vw] shrink-0 snap-start rounded-[1.75rem] p-5" style={{ background: "var(--cream)" }}>
                <div className="mx-auto aspect-[200/280] w-full max-w-[16rem]">
                  <Replay>{(k) => <div key={k} className="h-full w-full"><it.Scene lang={lang} /></div>}</Replay>
                </div>
                <span className="mt-4 inline-block rounded-full bg-[var(--green-500)] px-2.5 py-1 text-[11px] font-semibold text-white">{it[lang].tag}</span>
                <h3 className="mt-2 text-lg font-semibold text-[var(--ink)]">{it[lang].name}</h3>
                <p className="mt-1 text-sm text-[var(--ink-60)]">{it[lang].line}</p>
              </article>
            ))}
          </AutoScroller>
        </div>
      </div>
    </section>
  );
}
