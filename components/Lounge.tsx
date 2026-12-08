"use client";
import { useLang } from "@/lib/useLang";
import { lp } from "@/lib/i18n";
import { tr } from "@/lib/copy";
import Link from "next/link";
import AutoScroller from "./AutoScroller";

/* Five lounge spaces. Moves by itself; swipe, drag or use the arrows to move by hand. */
export default function Lounge() {
  const lang = useLang();
  const t = tr(lang).lounge;
  const nav = tr(lang).doctors;
  return (
    <section id="lounge" className="bg-white py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
        <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
        <h2 className="font-display mt-3 text-4xl text-[var(--plum-700)] md:text-5xl">{t.h}</h2>
        <p className="mt-2 text-[var(--ink-60)]">{t.sub} <Link href={lp(lang, "/gallery")} className="font-semibold text-[var(--green-700)] underline-offset-4 hover:underline">{t.gallery}</Link></p>
      </div>
      <AutoScroller className="mt-10" interval={3500} labels={[nav.prev, nav.next]} rowClassName="gap-5 px-4 md:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        {t.spaces.map((s) => (
          <figure key={s} className="relative h-[52svh] max-h-[560px] w-[78vw] shrink-0 snap-start overflow-hidden rounded-[1.75rem] md:w-[38vw]">
            <div className="absolute inset-0 grid place-items-center bg-[var(--green-100)] text-sm text-[var(--plum-700)]/50">[ {s} {t.photo} ]</div>
            <figcaption className="absolute bottom-4 left-4 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[var(--plum-700)]">{s}</figcaption>
          </figure>
        ))}
      </AutoScroller>
    </section>
  );
}
