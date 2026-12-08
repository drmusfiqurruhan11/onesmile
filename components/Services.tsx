"use client";
import { useLang } from "@/lib/useLang";
import { lp } from "@/lib/i18n";
import { tr } from "@/lib/copy";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Sparkle } from "lucide-react";
import Link from "next/link";

const LIST = [
  { t: "Microscope root canal", d: "Hidden canals found and sealed under up to 20× magnification.", img: "/services/01_microscope.jpg", href: "/services/root-canal", alt: "Dental operating microscope over a treatment chair" },
  { t: "Medical diastema correction", d: "Close the front-teeth gap with a natural, lasting result.", img: "/services/02_diastema.jpg", href: "/services/veneers-esthetic", alt: "Close-up of a smile with a gap between the front teeth" },
  { t: "Dental implants", d: "Fixed, natural-feeling replacement for missing teeth.", img: "/services/03_implant.jpg", href: "/services/dental-implants", alt: "Dental implant, abutment and ceramic crown" },
  { t: "Laser whitening", d: "Brighter teeth, safely, in a single visit.", img: "/services/04_whitening.jpg", href: "/services/whitening", alt: "Bright white smile after teeth whitening" },
  { t: "Cosmetic restoration", d: "Chipped or worn teeth rebuilt to look like your own.", img: "/services/05_cosmetic.jpg", href: "/services/veneers-esthetic", alt: "Porcelain veneers beside a before-and-after tooth model" },
  { t: "Full mouth rehabilitation", d: "A complete smile, planned step by step.", img: "/services/06_fullmouth.jpg", href: "/services/crowns-bridges", alt: "Full mouth treatment planning: articulator, X-ray and shade guide" },
];

/* Ref video: infinite "Our Services" marquee (Lucide Sparkle, thin) + expanding line list. No prices, ever. */
export default function Services() {
  const lang = useLang();
  const t = tr(lang).services;
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  useGSAP(() => {
    gsap.to(".sv-track", { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
  }, { scope: root });

  return (
    <section ref={root} className="bg-[var(--cream)] py-20 md:py-28">
      <div className="overflow-hidden whitespace-nowrap">
        <div className="sv-track inline-flex will-change-transform">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="font-display inline-flex items-center gap-6 px-6 text-6xl text-[var(--ink)] md:gap-10 md:px-10 md:text-8xl">
              {t.title} <Sparkle aria-hidden className="size-8 md:size-12" strokeWidth={1} />
            </span>
          ))}
        </div>
      </div>
      <ul className="mx-auto mt-12 max-w-5xl px-4 md:px-8">
        {LIST.map((s, i) => (
          <li key={s.t} className="border-t border-[var(--ink)]/15 last:border-b">
            <button onClick={() => setOpen(i)} onMouseEnter={() => setOpen(i)} className="flex w-full items-center justify-between gap-4 py-5 text-left">
              <span className={`text-2xl transition-colors md:text-4xl text-[var(--ink)]`}>{t.list[i][0]}</span>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-transform duration-500 text-[var(--ink)] ${open === i ? "rotate-45 border-[var(--ink)]" : "border-[var(--ink)]/30"}`}>+</span>
            </button>
            <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <div className="flex flex-col gap-5 pb-6 md:flex-row md:items-center">
                  <img src={s.img} alt={s.alt} loading="lazy" decoding="async" className="aspect-[16/9] w-full rounded-2xl object-cover md:w-[26rem]" />
                  <div>
                    <p className="max-w-md text-[var(--ink-60)]">{t.list[i][1]}</p>
                    <Link href={lp(lang, s.href)} className="mt-3 inline-block text-sm font-semibold text-[var(--ink)] underline-offset-4 hover:underline">{t.more}</Link>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-10 flex max-w-5xl flex-wrap gap-3 px-4 md:px-8">
        <Link href={lp(lang, "/services")} className="rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.all}</Link>
      </div>
    </section>
  );
}
