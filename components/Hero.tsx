"use client";
import { useLang } from "@/lib/useLang";
import { lp } from "@/lib/i18n";
import { toBn, tr } from "@/lib/copy";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);
import { bookingLink, BOOKING_ATTRS, PHONE, PHONE_TEL } from "@/lib/site";
import Stamp from "./Stamp";

/* Hero: white page, photo anchored RIGHT. The photo's own left side is white sheet,
   so it reads full-bleed while the green headline sits on the white part.
   No gradients, no overlays. Mobile: text on white on top, photo below. */
export default function Hero() {
  const lang = useLang();
  const t = tr(lang).hero;
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const sec = root.current!;
      // Intro: photo wipes in from the right, headline rises word by word, then the rest.
      const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
      intro
        .from(".h-img", { clipPath: "inset(0% 0% 0% 100%)", scale: 1.08, duration: 1.6, ease: "expo.inOut" })
        .from(".h-word", { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.08 }, 0.35)
        .from(".h-fade", { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.1 }, 0.9);

      // Sticky hero: the next section slides OVER it. If the hero is taller than the screen (phones),
      // it sticks at its bottom edge so nothing gets hidden.
      const setTop = () => { sec.style.top = `${Math.min(0, window.innerHeight - sec.offsetHeight)}px`; };
      setTop();
      ScrollTrigger.addEventListener("refreshInit", setTop);
      return () => ScrollTrigger.removeEventListener("refreshInit", setTop);
    },
    { scope: root }
  );

  return (
    <section ref={root} className="sticky top-0 z-0 overflow-hidden bg-white [backface-visibility:hidden] [transform:translateZ(0)] md:h-[100svh] md:min-h-[640px]">
      <div className="h-inner relative h-full">
      {/* Photo: right-anchored, natural colours */}
      <div className="h-img absolute inset-0 hidden bg-white bg-cover bg-[right_center] md:block" style={{ backgroundImage: "url(/hero/hero.jpg)" }} />

      {/* space for the global fixed header */}
      <div className="h-[72px] md:h-[84px]" aria-hidden />

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col justify-center px-4 pb-10 pt-8 md:h-[calc(100%-84px)] md:px-8 md:pb-0 md:pt-0">
        <div className="md:max-w-[44%]">
          <p className="h-fade text-xs font-semibold tracking-[0.25em] text-[var(--green-500)]">{t.eyebrow}</p>
          <h1 className="mt-4 text-[clamp(2.8rem,6vw,5.6rem)] font-light leading-[1.02] tracking-tight text-[var(--green-700)]">
            <span className="block overflow-hidden pb-1">
              <span className="h-word inline-block">{t.l1a}</span>{" "}<span className="h-word inline-block">{t.l1b}</span>
            </span>
            <span className="block overflow-hidden pb-3">
              <span className="h-word font-display inline-block italic text-[var(--green-500)]">{t.l2}</span>
            </span>
          </h1>
          <p className="h-fade mt-5 max-w-sm text-sm text-[var(--ink-60)] md:text-base">{t.sub}</p>
          <div className="h-fade mt-8 flex flex-wrap gap-3">
            <a href={bookingLink(lang)} {...BOOKING_ATTRS} className="rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.cta}</a>
            <a href={`tel:${PHONE_TEL}`} className="rounded-full border-2 border-[var(--green-500)] px-6 py-3 text-sm font-semibold text-[var(--green-700)]">{t.call} {lang === "bn" ? toBn(PHONE) : PHONE}</a>
          </div>
        </div>
      </div>

      {/* Mobile photo */}
      <div className="h-img aspect-[4/5] w-full bg-cover bg-[72%_center] md:hidden" style={{ backgroundImage: "url(/hero/hero.jpg)" }} />

      <Stamp text={tr(lang).stamp} className="h-fade absolute bottom-6 right-4 z-10 md:bottom-10 md:right-10" />
      </div>
    </section>
  );
}
