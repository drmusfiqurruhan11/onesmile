import Link from "next/link";
import { REVIEWS, RATING } from "@/lib/reviews";
import { MAP_EMBED, GOOGLE_REVIEWS, ADDRESS, ADDRESS_NOTE, PHONE, PHONE_TEL, bookingLink, BOOKING_ATTRS } from "@/lib/site";
import { lp, type Lang } from "@/lib/i18n";
import { toBn, tr } from "@/lib/copy";
/* Section colour rule: each section is GREEN (1), PURPLE (2) or WHITE/CREAM (0).
   Green never mixes with purple inside one section. Cream sections pick ONE accent.
   Every section takes `lang`. Google reviews are never translated. */

/* 0 · white · GREEN accent */
export function Reviews({
  lang = "en",
  reviews,
  score,
  count,
}: {
  lang?: Lang;
  reviews?: { name: string; link: string; when?: string; text: string }[];
  score?: number;
  count?: number;
}) {
  const t = tr(lang).reviews;
  const list = reviews && reviews.length > 0 ? reviews : REVIEWS;
  const currentCount = count ?? RATING.count;

  return (
    <section className="bg-white px-4 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
            <h2 className="font-display mt-3 text-4xl text-[var(--plum-700)] md:text-5xl">{t.h}</h2>
          </div>
          <RatingBadge lang={lang} score={score} count={count} />
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {list.slice(0, 6).map((r) => <ReviewCard key={r.name} lang={lang} {...r} />)}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={lp(lang, "/reviews")} className="rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.more}</Link>
          <a href={GOOGLE_REVIEWS} target="_blank" rel="noopener" className="rounded-full border-2 border-[var(--green-500)] px-6 py-3 text-sm font-semibold text-[var(--green-700)]">{t.google(currentCount)}</a>
        </div>
      </div>
    </section>
  );
}

export function RatingBadge({
  lang = "en",
  score,
  count,
}: {
  lang?: Lang;
  score?: number;
  count?: number;
}) {
  const t = tr(lang).reviews;
  const activeScore = score ?? RATING.score;
  const activeCount = count ?? RATING.count;

  return (
    <a href={GOOGLE_REVIEWS} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-2xl bg-[var(--green-100)] px-5 py-3">
      <span className="font-display text-3xl text-[var(--plum-700)]">{lang === "bn" ? toBn(activeScore) : activeScore}</span>
      <span className="text-sm leading-tight text-[var(--ink-60)]"><span style={{ color: "#E8A317" }} aria-hidden>★★★★★</span><br />{t.count(activeCount)}</span>
    </a>
  );
}

/* Review text stays exactly as the patient wrote it, in every language. */
export function ReviewCard({ name, text, link, lang = "en" }: { name: string; text: string; link: string; lang?: Lang }) {
  const t = tr(lang).reviews;
  return (
    <a href={link} target="_blank" rel="noopener" aria-label={t.aria(name)} className="group flex flex-col rounded-3xl border border-[var(--plum-700)]/10 bg-[var(--green-100)] p-6 transition-shadow hover:shadow-[0_16px_32px_rgba(28,23,38,0.1)]">
      <blockquote lang="en" className="flex-1 text-[var(--ink)]">&ldquo;{text}&rdquo;</blockquote>
      <span className="mt-5 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white font-semibold text-[var(--plum-700)]">{name.trim()[0].toUpperCase()}</span>
        <span className="text-sm"><span className="font-semibold text-[var(--ink)]">{name}</span><br /><span className="text-[var(--green-700)] group-hover:underline">{t.view}</span></span>
      </span>
    </a>
  );
}

/* 0 · cream · GREEN accent */
export function WhyUs({ lang = "en" }: { lang?: Lang }) {
  const t = tr(lang).why;
  return (
    <section className="bg-[var(--cream)] px-4 py-20 md:px-8 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1fr_1.4fr] md:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
          <h2 className="font-display mt-3 text-4xl text-[var(--plum-700)] md:text-5xl">{t.h}</h2>
          <a href={bookingLink(lang)} {...BOOKING_ATTRS} className="mt-8 inline-block rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.cta}</a>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {t.points.map(([k, v]) => (
            <div key={v} className="rounded-3xl bg-white p-5">
              <div className="font-display text-4xl text-[var(--green-500)]">{k}</div>
              <div className="mt-2 text-sm text-[var(--ink-60)]">{v}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 0 · white · GREEN accent */
export function Faq({ lang = "en" }: { lang?: Lang }) {
  const t = tr(lang).faq;
  return (
    <section className="bg-white px-4 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
        <h2 className="font-display mt-3 text-4xl text-[var(--plum-700)] md:text-5xl">{t.h}</h2>
        <div className="mt-10">
          {t.qs.map(([q, a]) => (
            <details key={q} className="group border-t border-[var(--plum-700)]/15 py-5 last:border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-[var(--plum-700)] md:text-xl">
                {q}<span className="text-2xl text-[var(--green-700)] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl text-[var(--ink-60)]">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 0 · cream · GREEN accent */
export function Contact({ lang = "en" }: { lang?: Lang }) {
  const t = tr(lang).contact;
  return (
    <section id="contact" className="bg-[var(--cream)] px-4 py-20 md:px-8 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
          <h2 className="font-display mt-3 text-4xl text-[var(--plum-700)] md:text-5xl">{t.h}</h2>
          <p className="mt-5 text-[var(--ink-60)]" lang="en">{ADDRESS}. {ADDRESS_NOTE}.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={bookingLink(lang)} {...BOOKING_ATTRS} className="rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{tr(lang).nav.book}</a>
            <a href={`tel:${PHONE_TEL}`} className="rounded-full border-2 border-[var(--green-500)] px-6 py-3 text-sm font-semibold text-[var(--green-700)]">{t.call} {lang === "bn" ? toBn(PHONE) : PHONE}</a>
          </div>
          <Link href={lp(lang, "/contact")} className="mt-6 inline-block text-sm font-semibold text-[var(--green-700)]">{t.details}</Link>
        </div>
        <iframe src={MAP_EMBED} title={t.mapTitle} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" className="min-h-[320px] w-full rounded-3xl border-0" />
      </div>
    </section>
  );
}
