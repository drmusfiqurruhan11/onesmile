import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { bookingLink, BOOKING_ATTRS } from "@/lib/site";

/* Full-screen photo cover for a service page. Text sits ON the photo.
   Readability without gradients (brand rule): one flat dark tint over the whole photo,
   a stronger flat tint on phones (photo is cropped and busier there), and a soft text shadow.
   The photo keeps the subject on the right (objectPosition) so the left stays free for text. */
export type HeroCfg = {
  img: string; alt: { en: string; bn: string }; pos?: string; posMobile?: string;
  /* Hide the chips on phones when the subject sits low in the photo and the text would cover it. */
  chipsDesktopOnly?: boolean;
  en: { eyebrow: string; h: string; sub: string; chips: string[]; cta: string; scroll: string };
  bn: { eyebrow: string; h: string; sub: string; chips: string[]; cta: string; scroll: string };
};

export default function ImageHero({ cfg, lang, topic, crumbs }: { cfg: HeroCfg; lang: Lang; topic: string; crumbs: { label: string; href?: string }[] }) {
  const t = cfg[lang];
  const shadow = { textShadow: "0 2px 18px rgba(0,0,0,.45)" };
  return (
    <section style={{ isolation: "isolate" }} className="relative flex min-h-screen flex-col justify-end overflow-hidden bg-[var(--ink)] text-white md:justify-center">
      <img src={cfg.img} alt={cfg.alt[lang]} className="absolute inset-0 hidden h-full w-full object-cover md:block" style={{ objectPosition: cfg.pos ?? "70% center", zIndex: 0 }} fetchPriority="high" />
      {/* Phone: the photo fills the whole hero too (no separate dark layer); text sits on its lower part. */}
      <img src={cfg.img} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover md:hidden" style={{ objectPosition: cfg.posMobile ?? "78% center", zIndex: 0 }} fetchPriority="high" />
      {/* flat tints: lighter on laptop, a little stronger on phone where text overlaps more of the photo */}
      <div aria-hidden className="absolute inset-0 hidden md:block" style={{ background: "rgba(18,14,30,.38)", zIndex: 1 }} />
      <div aria-hidden className="absolute inset-0 md:hidden" style={{ background: "rgba(18,14,30,.45)", zIndex: 1 }} />

      <div className="relative mx-auto w-full max-w-7xl px-4 pb-24 pt-28 md:px-8 md:pb-24 md:pt-32" style={{ zIndex: 2 }}>
        <nav aria-label="Breadcrumb" className="mb-6 hidden text-sm text-white/80 md:block">
          {crumbs.map((c, i) => (
            <span key={c.label}>
              {c.href ? <Link href={c.href} className="hover:text-white">{c.label}</Link> : <span className="text-white">{c.label}</span>}
              {i < crumbs.length - 1 && <span className="mx-2">/</span>}
            </span>
          ))}
        </nav>
        <div className="max-w-xl" style={shadow}>
          <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-500)]" style={{ textShadow: "none" }}>
            <span className="rounded-full bg-black/35 px-3 py-1.5">{t.eyebrow}</span>
          </p>
          <h1 className="font-display mt-4 text-4xl leading-[1.05] md:mt-5 md:text-7xl">{t.h}</h1>
          <p className="mt-3 text-base text-white/90 md:mt-5 md:text-xl">{t.sub}</p>
          <ul className={`mt-6 flex-wrap gap-2 ${cfg.chipsDesktopOnly ? "hidden md:flex" : "flex"}`} style={{ textShadow: "none" }}>
            {t.chips.map((c) => <li key={c} className="rounded-full border border-white/40 bg-black/30 px-3 py-1.5 text-sm font-semibold">{c}</li>)}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3" style={{ textShadow: "none" }}>
            <a href={bookingLink(lang, topic)} {...BOOKING_ATTRS} className="rounded-full bg-[var(--green-500)] px-7 py-4 font-semibold text-white hover:bg-[var(--green-700)]">{t.cta}</a>
            <a href="#more" className="flex items-center gap-1 px-2 py-4 text-sm font-semibold text-white/90 md:hidden">
              {t.scroll} <ChevronDown className="h-5 w-5" style={{ animation: "heroBob 1.6s ease-in-out infinite" }} />
            </a>
          </div>
        </div>
      </div>

      <a href="#more" className="absolute inset-x-0 bottom-6 mx-auto hidden w-fit flex-col items-center gap-1 text-sm font-semibold text-white/90 md:flex" style={{ textShadow: "0 1px 8px rgba(0,0,0,.5)", zIndex: 2 }}>
        {t.scroll}
        <ChevronDown className="h-6 w-6" style={{ animation: "heroBob 1.6s ease-in-out infinite" }} />
      </a>
      <style>{`@keyframes heroBob{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}@media (prefers-reduced-motion: reduce){[style*="heroBob"]{animation:none!important}}`}</style>
    </section>
  );
}
