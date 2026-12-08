import Link from "next/link";
import { PHONE, PHONE_TEL, bookingLink, BOOKING_ATTRS } from "@/lib/site";
import type { Lang } from "@/lib/i18n";
import { toBn, tr } from "@/lib/copy";

/* Shared building blocks for inner pages. Cream/white base, green accents, all CTAs green. */
export function PageHero({ eyebrow, title, intro, crumbs }: { eyebrow: string; title: string; intro?: string; crumbs?: { label: string; href?: string }[] }) {
  return (
    <section className="bg-[var(--cream)] px-4 pb-14 pt-32 md:px-8 md:pb-20 md:pt-40">
      <div className="mx-auto max-w-7xl">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-[var(--ink-60)]">
            {crumbs.map((c, i) => (
              <span key={c.label}>
                {c.href ? <Link href={c.href} className="hover:text-[var(--ink)]">{c.label}</Link> : <span className="text-[var(--ink)]">{c.label}</span>}
                {i < crumbs.length - 1 && <span className="mx-2">/</span>}
              </span>
            ))}
          </nav>
        )}
        <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{eyebrow}</p>
        <h1 className="font-display mt-3 max-w-4xl text-4xl text-[var(--ink)] md:text-6xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg text-[var(--ink-60)]">{intro}</p>}
      </div>
    </section>
  );
}

export function BookBand({ topic, title, lang = "en" }: { topic?: string; title?: string; lang?: Lang }) {
  const t = tr(lang);
  return (
    <section className="bg-white px-4 py-16 md:px-8 md:py-20">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-[2rem] bg-[var(--green-100)] p-8 md:flex-row md:items-center md:p-12">
        <div>
          <h2 className="font-display text-3xl text-[var(--ink)] md:text-4xl">{title ?? t.page.ready}</h2>
          <p className="mt-2 text-[var(--ink-60)]">{t.page.readySub}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={bookingLink(lang, topic)} {...BOOKING_ATTRS} className="rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.page.bookWa}</a>
          <a href={`tel:${PHONE_TEL}`} className="rounded-full border-2 border-[var(--green-500)] px-6 py-3 text-sm font-semibold text-[var(--green-700)]">{t.contact.call} {lang === "bn" ? toBn(PHONE) : PHONE}</a>
        </div>
      </div>
    </section>
  );
}
