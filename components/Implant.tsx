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
import Callout from "./Callout";
import ScrollHint from "./ScrollHint";

gsap.registerPlugin(ScrollTrigger);

/* GREEN section. Solid colour = the implant photo's own background (#8CA831) so the image
   blends seamlessly. No gradients. Scroll moves a "camera": whole implant → crown → abutment → fixture.
   yPercent = (0.5 - focusPoint) * scale * 100 keeps the focus point centred after scaling. */
const BG = "#8ca831";
const SHOTS = [
  { s: 1, x: 0, y: 0, k: "Dental implant", d: "A permanent tooth, rooted like a natural one.", b: "" },
  // focus points measured on implant.jpg: crown 0.27, abutment 0.42, fixture 0.66
  { s: 2.2, x: 0, y: 50.6, k: "Crown", d: "The visible tooth you bite and smile with.", b: "Looks and bites like a natural tooth. Colour-matched to yours." },
  { s: 2.8, x: 0, y: 22.4, k: "Abutment", d: "The abutment connects the crown to the implant.", b: "The strong link. Keeps the crown steady when you chew." },
  { s: 2.2, x: 0, y: -35.2, k: "Titanium fixture", d: "A titanium screw placed in the jawbone.", b: "Acts like a root. Bonds with your jaw and protects the bone." },
];

export default function Implant({ showMore = true }: { showMore?: boolean } = {}) {
  const lang = useLang();
  const t = tr(lang).implant;
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, () => {
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        // each shot: camera move (1) → pause with the label pointing at the part (0.5)
        const STEP = 1.5;
        SHOTS.forEach((p, i) => {
          if (i === 0) return;
          const t = (i - 1) * STEP;
          tl.to(".im-cam", { scale: p.s, xPercent: p.x, yPercent: p.y, duration: 1 }, t)
            .to(`.im-c-${i - 1}`, { autoAlpha: 0, y: -16, duration: 0.25 }, t)
            .fromTo(`.im-c-${i}`, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.3 }, t + 0.65)
            .fromTo(`.im-co-${i}`, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.25, ease: "power2.out" }, t + 0.8);
          if (i > 1) tl.to(`.im-co-${i - 1}`, { autoAlpha: 0, duration: 0.15 }, t);
        });
        tl.to(".im-hint", { autoAlpha: 0, duration: 0.2 }, 0.1);
        tl.to({}, { duration: 0.4 }); // short hold on the last label
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} className="relative h-[320svh] md:h-[400svh]">
      <div className="im-pin sticky top-0 grid h-[100svh] overflow-hidden md:grid-cols-[1fr_1fr]" style={{ background: BG }}>
        <div className="relative z-10 flex flex-col justify-between px-4 py-10 md:px-12">
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-white">{t.eyebrow}</p>
            <h2 className="font-display mt-3 text-4xl text-[var(--plum-700)] md:text-6xl">{t.h}</h2>
          </div>
          <div className="relative hidden h-32 md:block">
            {SHOTS.map((p, i) => (
              <div key={i} className={`im-c-${i} absolute bottom-0 left-0 max-w-sm ${i ? "invisible" : ""}`}>
                <div className="flex items-center gap-3">
                  <span className="h-0.5 w-10 bg-white" />
                  <span className="text-xs font-semibold tracking-[0.2em] text-white">0{i + 1} / 04</span>
                </div>
                <div className="mt-2 text-2xl font-semibold text-[var(--plum-700)]">{t.shots[i][0]}</div>
                <p className="mt-1 text-sm text-[var(--plum-700)]">{t.shots[i][1]}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4 self-start"><a href={bookingLink(lang, t.topic)} {...BOOKING_ATTRS} className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-[var(--plum-700)] hover:bg-[var(--cream)]">{t.cta}</a>{showMore && <Link href={lp(lang, "/services/dental-implants")} className="text-sm font-semibold text-white">{t.more}</Link>}</div>
        </div>
        {/* Mobile: implant in its own clear band between headline and caption (full opacity, no overlap). */}
        <div className="absolute inset-x-0 bottom-[18%] top-[22%] overflow-hidden md:relative md:inset-auto">
          <div className="im-cam absolute inset-0 origin-center bg-contain bg-center bg-no-repeat will-change-transform" style={{ backgroundImage: "url(/implant/implant.jpg)" }} />
        </div>
        {/* labels live outside the image box: on laptop the card sits in the green area on the left,
            with a long leader line to the part; on phones it stays next to the part */}
        {SHOTS.map((p, i) => i > 0 && (
          <Callout key={i} className={`im-co-${i} left-[60%] top-[52%] md:left-[77.5%] md:top-1/2`} side="left" reach="24vw" title={t.shots[i][0]} body={t.shots[i][2]} accent="var(--green-700)" />
        ))}
        <div className="im-hint absolute bottom-6 right-4 z-30 md:bottom-10 md:right-10">
          <ScrollHint desktop={t.hint} mobile={t.hint} />
        </div>
      </div>
    </section>
  );
}
