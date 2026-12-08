"use client";
import { useLang } from "@/lib/useLang";
import { lp } from "@/lib/i18n";
import { tr } from "@/lib/copy";
import Link from "next/link";
import { bookingLink, BOOKING_ATTRS } from "@/lib/site";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MoveVertical } from "lucide-react";
import ScrollHint from "./ScrollHint";

gsap.registerPlugin(ScrollTrigger);

/* Midline diastema: B&W "before" (gap) underneath, full-colour "after" (gap closed, purple kameez) on top,
   revealed through a horizontal band.
   - Scroll (pinned): band sits on the smile, widens, then opens to full colour.
   - Desktop hover: band follows the cursor up/down while it is still a band.
   Images (same framing): /diastema/before.jpg (mono), /diastema/after.jpg (colour). No gradients. */
const MOUTH_Y = 64; // % from top where the smile sits in the image

export default function Diastema() {
  const lang = useLang();
  const t = tr(lang).diastema;
  const root = useRef<HTMLElement>(null);
  const after = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLButtonElement>(null);
  const hint = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const band = { c: MOUTH_Y, h: 4 }; // centre and half-height in %
      const draw = () => {
        const top = Math.max(0, band.c - band.h);
        const bottom = Math.max(0, 100 - band.c - band.h);
        if (after.current) after.current.style.clipPath = `inset(${top}% 0% ${bottom}% 0%)`;
        if (line.current) {
          line.current.style.top = `${top}%`;
          line.current.style.height = `${100 - top - bottom}%`;
          line.current.style.opacity = band.h >= 45 ? "0" : "1";
        }
        const small = band.h <= 20;
        if (knob.current) { knob.current.style.top = `${band.c}%`; knob.current.style.opacity = small ? "1" : "0"; knob.current.style.pointerEvents = small ? "auto" : "none"; }
        if (hint.current) hint.current.style.opacity = small ? "1" : "0";
      };
      draw();

      // Drag the colour band with a finger (phone) or mouse: the round handle on the band.
      const stageEl = root.current!.querySelector<HTMLElement>(".dz-stage")!;
      const k = knob.current!;
      let dragging = false;
      const toBand = (y: number) => {
        const r = stageEl.getBoundingClientRect();
        band.c = Math.min(95, Math.max(5, ((y - r.top) / r.height) * 100));
        draw();
      };
      const down = (e: PointerEvent) => { if (band.h > 20) return; dragging = true; k.setPointerCapture(e.pointerId); e.preventDefault(); };
      const drag = (e: PointerEvent) => { if (dragging) toBand(e.clientY); };
      const up = () => { dragging = false; };
      k.addEventListener("pointerdown", down);
      k.addEventListener("pointermove", drag);
      k.addEventListener("pointerup", up);
      k.addEventListener("pointercancel", up);

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: draw,
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        tl.to(band, { h: 9, duration: 1, onUpdate: draw })
          .to(band, { c: 50, h: 50, duration: 1, onUpdate: draw })
          .fromTo(".dz-t1", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3 }, 1.2)
          .fromTo(".dz-t2", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 1.6);

        const stage = root.current!.querySelector<HTMLElement>(".dz-stage")!;
        const move = (e: PointerEvent) => {
          if (band.h > 20 || dragging) return; // already opened by scroll
          const r = stage.getBoundingClientRect();
          gsap.to(band, { c: ((e.clientY - r.top) / r.height) * 100, duration: 0.35, ease: "power2.out", onUpdate: draw, overwrite: "auto" });
        };
        const leave = () => { if (band.h <= 20) gsap.to(band, { c: MOUTH_Y, duration: 0.5, onUpdate: draw }); };
        stage.addEventListener("pointermove", move);
        stage.addEventListener("pointerleave", leave);
        return () => { stage.removeEventListener("pointermove", move); stage.removeEventListener("pointerleave", leave); };
      });
      // Mobile: no pin; band opens as the image scrolls through the viewport.
      mm.add("(max-width: 767px)", () => {
        gsap.timeline({ onUpdate: draw, scrollTrigger: { trigger: ".dz-stage", start: "top 70%", end: "bottom 30%", scrub: 0.5 } })
          .to(band, { h: 9, duration: 1, onUpdate: draw })
          .to(band, { c: 50, h: 50, duration: 1, onUpdate: draw });
      });
      return () => {
        mm.revert();
        k.removeEventListener("pointerdown", down);
        k.removeEventListener("pointermove", drag);
        k.removeEventListener("pointerup", up);
        k.removeEventListener("pointercancel", up);
      };
    },
    { scope: root }
  );

  return (
    <section ref={root} className="relative bg-white md:h-[280svh]">
      <div className="dz-pin relative overflow-hidden md:sticky md:top-0 md:h-[100svh]">
        <div className="dz-stage relative aspect-[16/9] w-full cursor-ns-resize md:absolute md:inset-0 md:aspect-auto">
          <div className="absolute inset-0 bg-cover bg-[30%_center] grayscale" style={{ backgroundImage: "url(/diastema/before.jpg)" }} />
          <div ref={after} className="absolute inset-0 bg-cover bg-[30%_center]" style={{ backgroundImage: "url(/diastema/after.jpg)" }} />
          {/* thin brand-green edges on the colour band */}
          <div ref={line} className="pointer-events-none absolute inset-x-0 border-y-2 border-[var(--green-500)]" />
          {/* drag handle on the band */}
          <button
            ref={knob}
            type="button"
            aria-label={t.drag}
            className="absolute right-4 z-10 grid h-11 w-11 -translate-y-1/2 touch-none place-items-center rounded-full border-2 border-white bg-[var(--green-500)] text-white shadow-[0_6px_18px_rgba(0,0,0,0.25)] transition-opacity md:right-[46%]"
          >
            <MoveVertical className="h-5 w-5" />
          </button>
          <div ref={hint} className="absolute bottom-4 left-4 z-10 transition-opacity md:bottom-8 md:left-8">
            <ScrollHint desktop={t.hintD} mobile={t.hintM} mobileIcon="drag" />
          </div>
        </div>

        <div className="relative z-10 px-4 py-10 md:absolute md:inset-y-0 md:right-0 md:flex md:w-[42%] md:flex-col md:justify-center md:px-12 md:py-0">
          <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-500)]">{t.eyebrow}</p>
          <div className="relative mt-4 min-h-[150px]">
            <div className="dz-t1 absolute inset-x-0 top-0 hidden md:block">
              <h2 className="font-display text-4xl text-[var(--green-700)] md:text-6xl">{t.before}</h2>
              <p className="mt-3 max-w-xs text-[var(--ink-60)]">{t.beforeSub}</p>
            </div>
            <div className="dz-t2 relative md:invisible md:absolute md:inset-x-0 md:top-0">
              <h2 className="font-display text-4xl text-[var(--green-700)] md:text-6xl">{t.after}</h2>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                {t.chips.map((c) => (
                  <span key={c} className="rounded-full border-2 border-[var(--green-500)] px-3 py-1.5 text-[var(--green-700)]">{c}</span>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-4"><a href={bookingLink(lang, t.topic)} {...BOOKING_ATTRS} className="inline-block rounded-full bg-[var(--green-500)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.cta}</a><Link href={lp(lang, "/services/veneers-esthetic")} className="text-sm font-semibold text-[var(--green-700)]">{t.more}</Link></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
