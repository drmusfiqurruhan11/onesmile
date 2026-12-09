"use client";
import { useLang } from "@/lib/useLang";
import { lp } from "@/lib/i18n";
import { tr } from "@/lib/copy";
import Link from "next/link";
import AutoScroller from "./AutoScroller";
import type { DbGalleryItem } from "@/lib/data/db";

/* Lounge spaces carousel. Renders CMS-uploaded lounge photos when present, falling back to default space slots. */
export default function Lounge({ items }: { items?: DbGalleryItem[] }) {
  const lang = useLang();
  const t = tr(lang).lounge;
  const nav = tr(lang).doctors;
  const hasDynamic = Boolean(items && items.length > 0);

  return (
    <section id="lounge" className="bg-white py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
        <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
        <h2 className="font-display mt-3 text-4xl text-[var(--plum-700)] md:text-5xl">{t.h}</h2>
        <p className="mt-2 text-[var(--ink-60)]">{t.sub} <Link href={lp(lang, "/gallery")} className="font-semibold text-[var(--green-700)] underline-offset-4 hover:underline">{t.gallery}</Link></p>
      </div>
      <AutoScroller className="mt-10" interval={3500} labels={[nav.prev, nav.next]} rowClassName="gap-5 px-4 md:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        {hasDynamic
          ? items!.map((item, idx) => {
              const title =
                lang === "bn"
                  ? item.title_bn?.trim() || item.title_en?.trim() || t.spaces[idx] || "ডেন্টাল লাউঞ্জ"
                  : item.title_en?.trim() || item.title_bn?.trim() || t.spaces[idx] || "Dental Lounge";
              return (
                <figure key={item.id || `${title}-${idx}`} className="group relative h-[52svh] max-h-[560px] w-[78vw] shrink-0 snap-start overflow-hidden rounded-[1.75rem] bg-[var(--green-100)] md:w-[38vw]">
                  <img
                    src={item.image_url}
                    alt={title}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/45 via-black/15 to-transparent" />
                  <figcaption className="absolute bottom-4 left-4 rounded-full bg-white/95 px-4 py-2 text-sm font-semibold text-[var(--plum-700)] shadow-sm backdrop-blur-sm">
                    {title}
                  </figcaption>
                </figure>
              );
            })
          : t.spaces.map((s) => (
              <figure key={s} className="relative h-[52svh] max-h-[560px] w-[78vw] shrink-0 snap-start overflow-hidden rounded-[1.75rem] md:w-[38vw]">
                <div className="absolute inset-0 grid place-items-center bg-[var(--green-100)] text-sm text-[var(--plum-700)]/50">[ {s} {t.photo} ]</div>
                <figcaption className="absolute bottom-4 left-4 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[var(--plum-700)]">{s}</figcaption>
              </figure>
            ))}
      </AutoScroller>
    </section>
  );
}
