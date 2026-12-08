"use client";
import { useLang } from "@/lib/useLang";
import { lp } from "@/lib/i18n";
import { tr } from "@/lib/copy";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import Callout from "./Callout";
import ScrollHint from "./ScrollHint";

gsap.registerPlugin(ScrollTrigger);

/* PURPLE section. Microscope "eyepiece": a hard-edged circle (clip-path, no gradient) on solid purple,
   centred on every screen. 3 real layers of a lower first molar:
   L1 access opening → L2 pulp floor + canal orifices → L3 inside the distal canal.
   `focus` = point (0–1) in the image where the NEXT layer lives; image is positioned and scaled on it.
   Each layer: pause (labels point at what you are seeing) → zoom into the next layer.
   Callout targets are image coordinates (u, v), mapped to screen at runtime (bg-cover maths), so the
   arrows land on the right spot on any screen. */
const IMG_W = 2048, IMG_H = 1143;
const F = 3.5;
const SEG = 1.4;
type Pt = { when: "arrive" | "leave" | "both"; u: number; v: number; side: "left" | "right"; sideMobile?: "left" | "right"; title: string; body: string };
const LAYERS: { focus: [number, number]; mag: string; line: string; pts: Pt[] }[] = [
  {
    focus: [0.495, 0.49], mag: "4×", line: "We save more of your tooth",
    pts: [{ when: "both", u: 0.5, v: 0.52, side: "right", title: "Small opening", body: "Only what's needed. More of your tooth stays." }],
  },
  {
    focus: [0.69, 0.5], mag: "12×", line: "No hidden canal left behind",
    pts: [
      { when: "arrive", u: 0.335, v: 0.31, side: "right", sideMobile: "right", title: "Hidden canal", body: "Often missed without a microscope. Not here." },
      { when: "leave", u: 0.68, v: 0.5, side: "right", sideMobile: "left", title: "Main canal", body: "Found, cleaned and sealed. No infection left inside." },
    ],
  },
  {
    focus: [0.5, 0.5], mag: "20×", line: "So the pain doesn't come back",
    pts: [{ when: "both", u: 0.45, v: 0.5, side: "right", sideMobile: "right", title: "Inside the canal", body: "Clean to the tip, so the tooth stays healthy for years." }],
  },
];

const PT_IDX = [0, 1, 3]; // first label index of each layer in the copy list

/* tone: "plum" (home page) or "green" (Root Canal page). Same images, arrows and timing. */
export default function MicroscopeZoom({ tone = "plum", showMore = true }: { tone?: "plum" | "green"; showMore?: boolean } = {}) {
  const C = tone === "green" ? { bg: "var(--green-500)", soft: "var(--green-100)", accent: "var(--green-700)" } : { bg: "var(--plum-600)", soft: "var(--plum-100)", accent: "var(--plum-600)" };
  const lang = useLang();
  const t = tr(lang).micro;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const box = root.current!.querySelector<HTMLElement>(".mz-box")!;
      const layers = gsap.utils.toArray<HTMLElement>(".mz-layer");
      const texts = gsap.utils.toArray<HTMLElement>(".mz-text");

      // Each label sits on an image point. While its layer scales about the focus point, the point
      // moves to  focus + (point - focus) * scale  — we place the label there every frame, so the
      // arrow rides along with the zoom instead of popping in afterwards.
      type Lab = { el: HTMLElement; layer: number; bx: number; by: number; fx: number; fy: number; when: Pt["when"] };
      let labs: Lab[] = [];
      const place = () => {
        const w = box.clientWidth, h = box.clientHeight;
        const k = Math.max(w / IMG_W, h / IMG_H);
        const dw = IMG_W * k, dh = IMG_H * k;
        labs = [];
        LAYERS.forEach((l, i) =>
          l.pts.forEach((p, j) => {
            const el = box.querySelector<HTMLElement>(`.mz-co-${i}-${j}`);
            if (!el) return;
            labs.push({
              el, layer: i, when: p.when,
              bx: (w - dw) * l.focus[0] + p.u * dw, by: (h - dh) * l.focus[1] + p.v * dh,
              fx: w * l.focus[0], fy: h * l.focus[1],
            });
          })
        );
        track();
      };
      const clamp = (x: number) => Math.max(0, Math.min(1, x));
      const track = () => {
        labs.forEach((L) => {
          const ly = layers[L.layer];
          const sc = Number(gsap.getProperty(ly, "scale"));
          const op = Number(gsap.getProperty(ly, "opacity"));
          let a = 0;
          if (L.when === "arrive") a = sc < 1 ? clamp((sc - 0.75) / 0.2) : clamp(1 - (sc - 1.02) / 0.12);
          else if (L.when === "leave") a = sc < 1.04 ? 0 : sc < 1.2 ? clamp((sc - 1.04) / 0.16) : clamp(1 - (sc - 2.3) / 0.5);
          else a = sc < 0.98 ? clamp((sc - 0.75) / 0.2) : clamp(1 - (sc - 2.3) / 0.5); // "both"
          a *= op;
          L.el.style.left = `${L.fx + (L.bx - L.fx) * sc}px`;
          L.el.style.top = `${L.fy + (L.by - L.fy) * sc}px`;
          L.el.style.opacity = String(a);
          L.el.style.visibility = a > 0.01 ? "visible" : "hidden";
          // keep the card fully on screen (narrow phones): slide it sideways if it would spill out
          if (a > 0.01) {
            const card = L.el.querySelector<HTMLElement>(":scope > div");
            if (card) {
              card.style.marginLeft = "0px";
              const r = card.getBoundingClientRect(), pad = 10;
              const shift = r.left < pad ? pad - r.left : r.right > window.innerWidth - pad ? window.innerWidth - pad - r.right : 0;
              card.style.marginLeft = `${shift}px`;
            }
          }
        });
      };

      gsap.set(layers, { scale: 0.6, autoAlpha: 0 });
      gsap.set(layers[0], { scale: 1, autoAlpha: 1 });
      gsap.set(texts, { autoAlpha: 0, y: 20 });
      gsap.set(texts[0], { autoAlpha: 1, y: 0 });
      place();
      ScrollTrigger.addEventListener("refreshInit", place);
      window.addEventListener("resize", place);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: track,
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      const START = 0.35; // short hold so the first label is read before zooming
      LAYERS.forEach((_, i) => {
        const s = START + i * SEG;
        if (i < LAYERS.length - 1) {
          tl.to(layers[i], { scale: F, duration: 1, ease: "power1.in" }, s)
            .to(layers[i], { autoAlpha: 0, duration: 0.25 }, s + 0.75)
            .to(layers[i + 1], { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power1.out" }, s + 0.6)
            .to(texts[i], { autoAlpha: 0, y: -20, duration: 0.2 }, s + 0.5)
            .to(texts[i + 1], { autoAlpha: 1, y: 0, duration: 0.25 }, s + 0.8);
        } else {
          tl.to(layers[i], { scale: 1.12, duration: 0.6 }, s);
        }
      });
      tl.to(".mz-hint", { autoAlpha: 0, duration: 0.2 }, tl.duration() - 0.3);
      tl.to(".mz-bar", { scaleX: 1, duration: tl.duration() }, 0);

      return () => { ScrollTrigger.removeEventListener("refreshInit", place); window.removeEventListener("resize", place); };
    },
    { scope: root }
  );

  // same box for the eyepiece and the label layer: centred square on phones, full screen on laptop
  const boxCls =
    "absolute left-1/2 top-[45%] size-[min(86vw,46svh)] -translate-x-1/2 -translate-y-1/2 md:left-0 md:top-0 md:size-full md:translate-x-0 md:translate-y-0";

  return (
    <section id="treatments" ref={root} className="relative h-[500svh]">
      <div className="mz-pin sticky top-0 h-[100svh] overflow-hidden text-white" style={{ background: C.bg }}>
        {/* eyepiece */}
        <div className={`${boxCls} overflow-hidden rounded-full bg-black md:rounded-none md:[clip-path:circle(min(38vh,24vw)_at_50%_50%)]`}>
          {LAYERS.map((l, i) => {
            const pos = `${l.focus[0] * 100}% ${l.focus[1] * 100}%`;
            return (
              <div
                key={i}
                className="mz-layer absolute inset-0 bg-cover will-change-transform"
                style={{ backgroundImage: `url(/zoom/${i + 1}.jpg)`, backgroundPosition: pos, transformOrigin: pos }}
              />
            );
          })}
        </div>

        {/* labels (not clipped by the circle) */}
        <div className={`mz-box pointer-events-none z-20 ${boxCls}`}>
          {LAYERS.map((l, i) =>
            l.pts.map((p, j) => (
              <Callout key={`${i}-${j}`} className={`mz-co-${i} mz-co-${i}-${j}`} side={p.side} sideMobile={p.sideMobile} title={t.pts[PT_IDX[i] + j][0]} body={t.pts[PT_IDX[i] + j][1]} accent={C.accent} />
            ))
          )}
        </div>

        <div className="pointer-events-none relative z-10 mz-content flex h-full flex-col px-4 md:px-10 lg:px-14" style={{ paddingTop: 96, paddingBottom: "min(9.5rem, max(3rem, calc((1024px - 100vw) * 1000)))" }}>
          <div>
            <p className="text-xs font-semibold tracking-[0.25em]" style={{ color: C.soft }}>{t.eyebrow}</p>
            <h2 className="font-display mt-3 text-3xl md:max-w-[18rem] md:text-4xl lg:max-w-[20rem] lg:text-[2.75rem] lg:leading-[1.1]">{t.h1} <span style={{ color: C.soft }}>{t.h2}</span></h2>
            {showMore && <Link href={lp(lang, "/services/root-canal")} className="pointer-events-auto mt-4 inline-block text-sm font-semibold text-white underline-offset-4 hover:underline">{t.more}</Link>}
          </div>
          <div className="relative h-24" style={{ marginTop: "auto", marginBottom: 16 }}>
            {LAYERS.map((l, i) => (
              <div key={i} className="mz-text absolute bottom-0 left-0">
                <div className="font-display text-5xl md:text-6xl" style={{ color: C.soft }}>{l.mag}</div>
                <div className="text-xl font-semibold md:text-2xl">{t.layers[i]}</div>
              </div>
            ))}
          </div>
          <div className="h-[3px] w-full overflow-hidden rounded bg-white/15">
            <div className="mz-bar h-full origin-left scale-x-0 bg-[var(--cream)]" />
          </div>
        </div>

        <div className="mz-hint absolute bottom-24 right-4 z-30 md:bottom-12 md:left-1/2 md:right-auto md:-translate-x-1/2">
          <ScrollHint desktop={t.hintD} mobile={t.hintM} tone={tone === "green" ? "light" : undefined} />
        </div>
      </div>
    </section>
  );
}
