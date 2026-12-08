"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";

/* How an implant is placed, in 4 steps, on one code-drawn X-ray style diagram (same look as the root-canal scenes).
   1 gap + bone shrinking → 2 titanium screw into bone → 3 bone grips the screw → 4 abutment + crown.
   Auto-advances every 3.5 s; tapping a step pauses on it. Brand colours only. */

const INK = "#3a3142", ENAMEL = "#fffdf8", DENTIN = "#f3ead8", BONE = "#efe8dc", BONE_DOT = "#ddd2bf",
  GUM = "#f2c9c4", TI = "#b7bcc3", TI_D = "#8d939b", GREEN = "#93B03C";

const T = {
  en: {
    eyebrow: "HOW AN IMPLANT WORKS", h: "A new root, then a new tooth.", sub: "Four simple steps. Most of the time is just your bone healing.",
    steps: [
      ["The gap", "Without a root, the bone under a missing tooth slowly shrinks."],
      ["A titanium root", "A small titanium screw is placed in the bone, with numbing. Most people say it's easier than an extraction."],
      ["Bone grips it", "Over about 3 to 4 months, your bone grows tight around the screw."],
      ["Your new tooth", "A connector and a natural-looking cap go on top. Fixed, not removable."],
    ],
  },
  bn: {
    eyebrow: "ইমপ্লান্ট কীভাবে কাজ করে", h: "আগে নতুন শিকড়, তারপর নতুন দাঁত।", sub: "চারটা সহজ ধাপ। বেশিরভাগ সময়টা শুধু হাড় জোড়া লাগার।",
    steps: [
      ["ফাঁকা জায়গা", "শিকড় না থাকলে, ফাঁকা জায়গার নিচের হাড় আস্তে আস্তে ক্ষয় হয়।"],
      ["টাইটেনিয়াম শিকড়", "অবশ করে হাড়ে ছোট একটা টাইটেনিয়াম স্ক্রু বসানো হয়। বেশিরভাগ মানুষ বলেন, দাঁত তোলার চেয়েও সহজ।"],
      ["হাড় আঁকড়ে ধরে", "৩–৪ মাসে হাড় স্ক্রুর চারপাশে শক্ত করে জমে যায়।"],
      ["নতুন দাঁত", "ওপরে একটা সংযোগ আর আসল দাঁতের মতো ক্যাপ বসে। খুলতে হয় না।"],
    ],
  },
};

/* Neighbour tooth (crown + one root), drawn at x offset. */
function Neighbour({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-28 70 C-30 50 -18 42 -8 46 C0 40 10 42 14 46 C24 42 34 50 32 70 L28 118 C24 160 12 210 4 236 C0 244 -6 244 -8 236 C-16 210 -24 160 -26 118 Z" fill={DENTIN} stroke={INK} strokeWidth="2" />
      <path d="M-22 72 C-23 56 -14 50 -6 53 C0 48 8 50 12 53 C20 50 28 56 26 72 L24 112 Q2 108 -20 112 Z" fill={ENAMEL} opacity=".9" />
      <path d="M2 116 C2 160 2 200 2 232" stroke="#ef9f97" strokeWidth="4" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Diagram({ s }: { s: number }) {
  const ease = "transform .9s cubic-bezier(.2,.8,.2,1), opacity .6s ease";
  const boneTop = s === 0 ? 150 : 132; // shrunk bone in step 1
  return (
    <svg viewBox="0 0 200 280" className="h-full w-full" role="img" aria-label="Dental implant steps">
      {/* bone */}
      <path d={`M0 128 L60 128 C76 128 80 ${boneTop} 100 ${boneTop} C120 ${boneTop} 124 128 140 128 L200 128 L200 280 L0 280 Z`} fill={BONE} stroke={INK} strokeWidth="1.5" style={{ transition: "d .9s ease" }} />
      {[[20, 170], [44, 210], [150, 160], [178, 220], [30, 250], [168, 256], [70, 262], [130, 236], [64, 180], [140, 200]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="3" fill={BONE_DOT} />
      ))}
      {/* gum */}
      <path d={`M0 112 Q30 104 60 112 C78 116 82 ${s === 0 ? 136 : 122} 100 ${s === 0 ? 136 : 122} C118 ${s === 0 ? 136 : 122} 122 116 140 112 Q170 104 200 112 L200 132 L0 132 Z`} fill={GUM} stroke={INK} strokeWidth="1.5" />
      <Neighbour x={36} />
      <Neighbour x={164} />

      {/* step 1: shrinking arrows */}
      <g style={{ opacity: s === 0 ? 1 : 0, transition: "opacity .5s" }}>
        <path className="im-down" d="M100 156 L100 176 M93 169 L100 176 L107 169" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* step 3: bone gripping (green rings) */}
      <g style={{ opacity: s >= 2 ? 1 : 0, transition: "opacity .8s" }}>
        {[150, 172, 194, 216].map((y, i) => (
          <g key={y} className="im-grip" style={{ animationDelay: `${i * 0.15}s` }}>
            <circle cx="84" cy={y} r="3.5" fill={GREEN} />
            <circle cx="116" cy={y} r="3.5" fill={GREEN} />
          </g>
        ))}
      </g>

      {/* fixture (screw) */}
      <g style={{ transform: `translateY(${s >= 1 ? 0 : -150}px)`, opacity: s >= 1 ? 1 : 0, transition: ease }}>
        <path d="M89 136 L111 136 L110 222 Q100 238 90 222 Z" fill={TI} stroke={INK} strokeWidth="1.8" />
        {[146, 158, 170, 182, 194, 206, 218].map((y) => (
          <path key={y} d={`M87 ${y} L113 ${y - 6}`} stroke={TI_D} strokeWidth="2.2" strokeLinecap="round" />
        ))}
      </g>

      {/* abutment + crown */}
      <g style={{ transform: `translateY(${s >= 3 ? 0 : -120}px)`, opacity: s >= 3 ? 1 : 0, transition: ease }}>
        <path d="M93 112 L107 112 L109 136 L91 136 Z" fill={TI_D} stroke={INK} strokeWidth="1.6" />
        <g transform="translate(0 12)">
          <path d="M72 70 C70 50 82 42 92 46 C98 42 104 42 110 46 C120 42 132 50 128 70 L124 108 Q100 118 76 108 Z" fill={ENAMEL} stroke={INK} strokeWidth="2" />
          <path d="M84 60 Q92 54 98 58" stroke={DENTIN} strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      </g>
      <g style={{ opacity: s >= 3 ? 1 : 0, transition: "opacity .5s .7s" }}>
        <circle cx="150" cy="40" r="13" fill={GREEN} />
        <path d="M144 40 L148.5 44.5 L157 35.5" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

const CSS = `
@keyframes imDown{0%,100%{transform:translateY(0);opacity:.4}50%{transform:translateY(6px);opacity:1}}
.im-down{animation:imDown 1.4s ease-in-out infinite}
@keyframes imGrip{0%,100%{transform:scale(.6);opacity:.5}50%{transform:scale(1);opacity:1}}
.im-grip{transform-box:fill-box;transform-origin:center;animation:imGrip 1.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.im-down,.im-grip{animation:none}}
`;

export default function ImplantSteps({ lang }: { lang: Lang }) {
  const t = T[lang];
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

  return (
    <section ref={root} className="bg-white px-4 py-16 md:px-8 md:py-24">
      <style>{CSS}</style>
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
        <h2 className="font-display mt-3 text-4xl text-[var(--ink)] md:text-5xl">{t.h}</h2>
        <p className="mt-3 max-w-2xl text-[var(--ink-60)]">{t.sub}</p>
        <div className="mt-10 grid items-center gap-6 md:grid-cols-2 md:gap-10">
          <div className="hidden rounded-[2rem] p-6 md:order-2 md:block" style={{ background: "var(--cream)" }}>
            <div className="mx-auto w-full" style={{ maxWidth: 300, aspectRatio: "200/280" }}><Diagram s={s} /></div>
          </div>
          <ol className="space-y-2 md:order-1">
            {t.steps.map(([name, line], k) => (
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
                    <div className="mx-auto w-full" style={{ maxWidth: 200, aspectRatio: "200/280" }}><Diagram s={s} /></div>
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
