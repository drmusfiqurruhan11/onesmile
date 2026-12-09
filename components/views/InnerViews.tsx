import Link from "next/link";
import { notFound } from "next/navigation";
import { ADDRESS, ADDRESS_NOTE, FACEBOOK, GOOGLE_REVIEWS, HOURS, MAP_EMBED, MAP_LINK, PHONE, PHONE_2, PHONE_TEL, SERVICES, localService, bookingLink, BOOKING_ATTRS , waLink } from "@/lib/site";
import { REVIEWS, RATING } from "@/lib/reviews";
import { REELS } from "@/lib/reels";
import { lp, type Lang } from "@/lib/i18n";
import { DOCTOR_ROLES_BN, toBn, tr } from "@/lib/copy";
import { DOCTORS, docSlug } from "@/components/doctors-data";
import DoctorsDirectory from "@/components/DoctorsDirectory";
import type { DbDoctor } from "@/lib/data/db";
import { BookBand, PageHero } from "@/components/PageParts";
import { RatingBadge, ReviewCard } from "@/components/Extras";
import { ReelCard } from "@/components/Reels";
import CavityClasses from "@/components/CavityClasses";
import ServiceSymptoms from "@/components/ServiceSymptoms";
import BookingForm from "@/components/BookingForm";
import ImageHero from "@/components/ImageHero";
import ServiceProof from "@/components/ServiceProof";
import MicroscopeZoom from "@/components/MicroscopeZoom";
import RootCanalTreatments from "@/components/RootCanalTreatments";
import PainlessReveal from "@/components/PainlessReveal";
import ImplantSteps from "@/components/ImplantSteps";
import CrownSteps from "@/components/CrownSteps";
import DentureChooser from "@/components/DentureChooser";
import VeneerSlider from "@/components/VeneerSlider";
import GumStates from "@/components/GumStates";
import AftercareSteps from "@/components/AftercareSteps";
import EruptionTimeline from "@/components/EruptionTimeline";
import WhiteningShade from "@/components/WhiteningShade";
import Implant from "@/components/Implant";
import { SERVICE_EXTRAS, ServiceFaq, ServiceOptions } from "@/components/ServiceExtras";

/* All inner pages, rendered in English or Bangla. Route files under app/ and app/bn/ are thin wrappers. */
const home = (lang: Lang) => ({ label: tr(lang).page.home, href: lp(lang, "/") });

export function ServicesView({ lang, services }: { lang: Lang; services?: any[] }) {
  const t = tr(lang).svcPage;
  const rawList = services && services.length > 0 ? services : SERVICES;
  return (
    <main>
      <PageHero eyebrow={t.eyebrow} title={t.h} intro={t.intro} crumbs={[home(lang), { label: tr(lang).nav.services }]} />
      <section className="bg-white px-4 py-16 md:px-8 md:py-24">
        <ul className="mx-auto grid max-w-7xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rawList.map((raw) => {
            const s = raw.slug && raw.name_en ? {
              slug: raw.slug,
              name: lang === "bn" ? raw.name_bn || raw.name_en : raw.name_en,
              short: lang === "bn" ? raw.short_bn || raw.short_en : raw.short_en,
              img: raw.img,
              groups: raw.groups || [],
            } : localService(raw, lang);
            return (
              <li key={s.slug}>
                <Link href={lp(lang, `/services/${s.slug}`)} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--ink)]/10 bg-[var(--cream)] transition-shadow hover:shadow-[0_20px_40px_rgba(28,23,38,0.1)]">
                  {s.img ? <img src={s.img} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" /> : <div className="aspect-[16/9] w-full bg-[var(--green-100)]" />}
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-xl font-semibold text-[var(--ink)]">{s.name}</h2>
                    <p className="mt-2 flex-1 text-sm text-[var(--ink-60)]">{s.short}</p>
                    <span className="mt-4 text-sm font-semibold text-[var(--green-700)]">{t.count(s.groups.reduce((n: number, g: any) => n + (g.items?.length || 0), 0))}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <BookBand lang={lang} />
    </main>
  );
}

export function ServiceView({ slug, lang }: { slug: string; lang: Lang }) {
  const raw = SERVICES.find((x) => x.slug === slug);
  if (!raw) notFound();
  const s = localService(raw, lang);
  const t = tr(lang).svcPage;
  const others = SERVICES.filter((x) => x.slug !== s.slug).slice(0, 4);
  return (
    <main>
      {SERVICE_EXTRAS[s.slug]?.hero ? <ImageHero cfg={SERVICE_EXTRAS[s.slug]!.hero!} lang={lang} topic={s.name} crumbs={[home(lang), { label: tr(lang).nav.services, href: lp(lang, "/services") }, { label: s.name }]} /> : <PageHero eyebrow={t.treatment} title={s.name} intro={s.intro} crumbs={[home(lang), { label: tr(lang).nav.services, href: lp(lang, "/services") }, { label: s.name }]} />}
      <div id="more" className="scroll-mt-20" />
      <ServiceSymptoms slug={s.slug} lang={lang} topic={s.name} />
      {s.slug === "fillings" && <CavityClasses lang={lang} />}
      {s.slug === "root-canal" && <MicroscopeZoom tone="green" showMore={false} />}
      {s.slug === "root-canal" && <PainlessReveal lang={lang} />}
      {s.slug === "root-canal" && <RootCanalTreatments lang={lang} />}
      {s.slug === "crowns-bridges" && <CrownSteps lang={lang} />}
      {s.slug === "dentures" && <DentureChooser lang={lang} />}
      {s.slug === "veneers-esthetic" && <VeneerSlider lang={lang} />}
      {s.slug === "whitening" && <WhiteningShade lang={lang} />}
      {s.slug === "gum-care" && <GumStates lang={lang} />}
      {s.slug === "oral-surgery" && <AftercareSteps lang={lang} />}
      {s.slug === "children" && <EruptionTimeline lang={lang} />}
      {s.slug === "dental-implants" && <ImplantSteps lang={lang} />}
      {s.slug === "dental-implants" && <Implant showMore={false} />}
      {s.slug === "dental-implants" && <PainlessReveal lang={lang} slug="dental-implants" />}
      {s.slug !== "root-canal" && (
      <section className="bg-white px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_22rem]">
          <div>
            {s.img && s.slug !== "root-canal" && s.slug !== "veneers-esthetic" && s.slug !== "whitening" && <img src={s.img} alt="" className="mb-12 aspect-[16/9] w-full rounded-3xl object-cover" />}
            {SERVICE_EXTRAS[s.slug]?.options ? <ServiceOptions slug={s.slug} lang={lang} /> : s.groups.map((g, gi) => (
              <div key={gi} className={gi ? "mt-14" : ""}>
                <h2 className="font-display text-3xl text-[var(--ink)]">{g.title ?? t.offer}</h2>
                <ul className="mt-6 divide-y divide-[var(--ink)]/10 border-y border-[var(--ink)]/10">
                  {g.items.map((it) => (
                    <li key={it.name} className="grid gap-1 py-5 md:grid-cols-[16rem_1fr] md:gap-8">
                      <h3 className="font-semibold text-[var(--ink)]" lang="en">{it.name}</h3>
                      <p className="text-[var(--ink-60)]">{it.d}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {!SERVICE_EXTRAS[s.slug]?.options && <p className="mt-8 text-sm text-[var(--ink-60)]">{t.note}</p>}
          </div>
          <aside className="h-fit rounded-3xl bg-[var(--green-100)] p-6 lg:sticky lg:top-28">
            <p className="font-semibold text-[var(--ink)]">{t.bookH}</p>
            <p className="mt-2 text-sm text-[var(--ink-60)]">{t.bookP(s.name)}</p>
            <a href={bookingLink(lang, s.name)} {...BOOKING_ATTRS} className="mt-5 block rounded-full bg-[var(--green-500)] px-6 py-3.5 text-center text-sm font-semibold text-white hover:bg-[var(--green-700)]">{tr(lang).page.bookWa}</a>
            <p className="mt-8 text-sm font-semibold text-[var(--ink)]">{t.others}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {others.map((o) => <li key={o.slug}><Link href={lp(lang, `/services/${o.slug}`)} className="text-[var(--green-700)] hover:underline">{localService(o, lang).name}</Link></li>)}
              <li><Link href={lp(lang, "/services")} className="font-semibold text-[var(--ink)] hover:underline">{tr(lang).nav.allServices}</Link></li>
            </ul>
          </aside>
        </div>
      </section>
      )}
      <ServiceFaq slug={s.slug} lang={lang} />
      <ServiceProof proof={SERVICE_EXTRAS[s.slug]?.proof} lang={lang} />
      <BookBand topic={s.name} lang={lang} />
    </main>
  );
}

export function StoryView({ lang, doctor }: { lang: Lang; doctor?: DbDoctor }) {
  const t = tr(lang).story;

  const eyebrow =
    (lang === "bn"
      ? doctor?.story_eyebrow_bn?.trim() || doctor?.story_eyebrow_en?.trim()
      : doctor?.story_eyebrow_en?.trim() || doctor?.story_eyebrow_bn?.trim()) || t.e2;

  const heading =
    (lang === "bn"
      ? doctor?.story_heading_bn?.trim() || doctor?.story_heading_en?.trim()
      : doctor?.story_heading_en?.trim() || doctor?.story_heading_bn?.trim()) || t.h2;

  const storyBody =
    lang === "bn"
      ? doctor?.story_body_bn?.trim() || doctor?.story_body_en?.trim() || ""
      : doctor?.story_body_en?.trim() || doctor?.story_body_bn?.trim() || "";

  const storyPhoto =
    doctor?.story_photo_url?.trim() ||
    doctor?.modal_photo_url?.trim() ||
    doctor?.photo_url?.trim() ||
    "";

  const doctorName =
    doctor?.name && !(lang === "bn" && doctor.name === "Dr. Md. Musfiqur Ruhan")
      ? doctor.name
      : lang === "bn"
        ? "ডা. মো. মুশফিকুর রুহান"
        : "Dr. Md. Musfiqur Ruhan";

  const creds = doctor?.creds?.trim() || "BDS (SDC) · FICD (USA) · PGT (Japan) · PGT (OMFS)";

  const bio =
    (lang === "bn"
      ? doctor?.bio_bn?.trim() || doctor?.bio_en?.trim()
      : doctor?.bio_en?.trim() || doctor?.bio_bn?.trim()) || t.bio;

  const trainingItems: string[][] =
    doctor?.story_training && doctor.story_training.length > 0
      ? doctor.story_training.map((item) => [
          (lang === "bn" ? item.title_bn?.trim() || item.title_en : item.title_en) || "",
          (lang === "bn" ? item.place_bn?.trim() || item.place_en : item.place_en) || "",
        ])
      : t.training;

  return (
    <main>
      <PageHero eyebrow={t.eyebrow} title={t.h} intro={t.intro} crumbs={[home(lang), { label: t.crumb }]} />
      <section className="bg-white px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
          {/* Left Side: Full-height Chamber / Equipment Portrait */}
          <div className="relative aspect-[4/5] w-full max-h-[640px] overflow-hidden rounded-[2rem] bg-[var(--green-100)] shadow-sm">
            {storyPhoto ? (
              <img
                src={storyPhoto}
                alt={doctorName}
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            ) : (
              <div className="grid h-full w-full place-items-center p-8 text-center text-sm text-[var(--ink-60)]">
                {t.photo}
              </div>
            )}
          </div>

          {/* Right Side: Founding Story & About Dr. Ruhan */}
          <div className="flex flex-col justify-center py-2">
            <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{eyebrow}</p>
            <h2 className="font-display mt-3 text-3xl text-[var(--ink)] md:text-4xl">{heading}</h2>
            {storyBody ? (
              <div className="mt-6 space-y-4 whitespace-pre-line text-base leading-relaxed text-[var(--ink)]/85 md:text-[17px]">
                {storyBody}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border-2 border-dashed border-[var(--green-500)]/50 p-5 text-[var(--ink-60)]">
                {t.placeholder}
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="bg-[var(--cream)] px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.e3}</p>
          <h2 className="font-display mt-3 text-3xl text-[var(--ink)] md:text-4xl">{doctorName}</h2>
          <p className="mt-2 text-[var(--ink-60)]" lang="en">{creds}</p>
          <p className="mt-4 max-w-2xl whitespace-pre-line text-[var(--ink-60)]">{bio}</p>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trainingItems.map(([a, b], idx) => (
              <li key={`${a}-${idx}`} className="rounded-3xl bg-white p-6">
                <p className="font-semibold text-[var(--ink)]">{a}</p>
                <p className="mt-1 text-sm text-[var(--green-700)]">{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <BookBand title={t.meet} lang={lang} />
    </main>
  );
}

export function DoctorsView({ lang, doctors }: { lang: Lang; doctors?: any[] }) {
  const t = tr(lang);
  const list = doctors && doctors.length > 0 ? doctors : DOCTORS;
  return (
    <main>
      <PageHero eyebrow={t.docPage.eyebrow} title={t.doctors.h} crumbs={[home(lang), { label: t.docPage.crumb }]} />
      <section className="bg-white px-4 py-16 md:px-8 md:py-24">
        <DoctorsDirectory lang={lang} doctors={list} />
      </section>
      <BookBand lang={lang} />
    </main>
  );
}

export function GalleryView({
  lang,
  photos,
  videos,
}: {
  lang: Lang;
  photos?: { id?: string; title_en?: string; title_bn?: string; image_url: string; category?: string }[];
  videos?: { id?: string; video_id?: string; views?: string; original_url?: string; embed_url?: string; embed?: string; platform?: "facebook_reel" | "youtube"; caption_en?: string; caption_bn?: string }[];
}) {
  const t = tr(lang).gallery;
  const videoList = videos && videos.length > 0
    ? videos.map((v) => ({
        id: v.video_id || v.id || `vid-${Math.random()}`,
        views: v.views,
        url: v.original_url,
        embed: v.embed_url || v.embed || "",
        platform: v.platform,
        caption_en: v.caption_en,
        caption_bn: v.caption_bn,
      }))
    : REELS;

  return (
    <main>
      <PageHero eyebrow={t.eyebrow} title={t.h} crumbs={[home(lang), { label: tr(lang).nav.gallery }]} />
      <section className="bg-white px-4 py-16 md:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="font-display text-3xl text-[var(--ink)]">{t.photos}</h2>
          {photos && photos.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
              {photos.map((p, i) => (
                <div key={p.id || i} className="group relative aspect-square overflow-hidden rounded-3xl bg-[var(--green-100)] border border-[var(--ink)]/10 shadow-sm transition hover:shadow-md">
                  <img
                    src={p.image_url}
                    alt={lang === "bn" ? p.title_bn || p.title_en || "" : p.title_en || p.title_bn || ""}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {(p.title_bn || p.title_en) && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 text-white">
                      <p className="text-xs font-semibold">{lang === "bn" ? p.title_bn || p.title_en : p.title_en || p.title_bn}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="grid aspect-square place-items-center rounded-3xl bg-[var(--green-100)] text-sm text-[var(--ink-60)]">{t.photo}</div>)}
            </div>
          )}
        </div>
      </section>
      <section id="videos" className="scroll-mt-28 bg-[var(--cream)] px-4 py-16 md:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="font-display text-3xl text-[var(--ink)]">{t.videos}</h2>
          <p className="mt-2 text-[var(--ink-60)]">{t.sub(videoList.length)}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-8 sm:justify-start">
            {videoList.map((r) => <ReelCard key={r.id} r={r} lang={lang} />)}
          </div>
          <a href={FACEBOOK} target="_blank" rel="noopener" className="mt-8 inline-block rounded-full border-2 border-[var(--green-500)] px-6 py-3 text-sm font-semibold text-[var(--green-700)]">{t.fb}</a>
        </div>
      </section>
      <BookBand lang={lang} />
    </main>
  );
}

export function ReviewsView({
  lang,
  reviews,
  rating,
}: {
  lang: Lang;
  reviews?: any[];
  rating?: { score: number; count: number };
}) {
  const t = tr(lang).reviews;
  const list = reviews && reviews.length > 0 ? reviews : REVIEWS;
  const score = rating?.score ?? RATING.score;
  const count = rating?.count ?? RATING.count;

  return (
    <main>
      <PageHero eyebrow={t.eyebrow} title={t.h} intro={t.intro} crumbs={[home(lang), { label: tr(lang).nav.reviews }]} />
      <section className="bg-white px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <RatingBadge lang={lang} score={score} count={count} />
          <div className="mt-10 columns-1 gap-5 md:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid">
            {list.map((r) => <ReviewCard key={r.name} lang={lang} {...r} />)}
          </div>
          <a href={GOOGLE_REVIEWS} target="_blank" rel="noopener" className="mt-6 inline-block rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.allGoogle(count)}</a>
        </div>
      </section>
      <BookBand lang={lang} />
    </main>
  );
}

export function ContactView({
  lang,
  settings,
  doctors,
}: {
  lang: Lang;
  settings?: any;
  doctors?: any[];
}) {
  const t = tr(lang).contact;
  const n = (x: string) => (lang === "bn" ? toBn(x) : x);
  const activePhone = settings?.phone || PHONE;
  const activePhone2 = settings?.phone_2 || PHONE_2;
  const activePhoneTel = settings?.phone_tel || PHONE_TEL;
  const activeAddress = settings?.address || ADDRESS;
  const activeAddressNote = settings?.address_note || ADDRESS_NOTE;
  const activeMapLink = settings?.map_link || MAP_LINK;
  const activeMapEmbed = settings?.map_embed || MAP_EMBED;
  const activeFb = settings?.facebook_url || FACEBOOK;
  const hours = lang === "bn" ? (settings?.hours_bn || "সকাল ১০টা থেকে খোলা · শুক্রবার বন্ধ") : (settings?.hours_en || HOURS);

  return (
    <main>
      <PageHero eyebrow={tr(lang).nav.contact.toUpperCase()} title={t.h} crumbs={[home(lang), { label: tr(lang).nav.contact }]} />
      <section id="book" className="scroll-mt-24 bg-white px-4 pt-16 md:px-8 md:pt-24">
        <div className="mx-auto max-w-4xl"><BookingForm lang={lang} doctors={doctors} /></div>
      </section>
      <section className="bg-white px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div className="space-y-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.address}</p>
              <p className="mt-2 text-lg text-[var(--ink)]" lang="en">{activeAddress}</p>
              <p className="text-[var(--ink-60)]" lang="en">{activeAddressNote}</p>
              <a href={activeMapLink} target="_blank" rel="noopener" className="mt-2 inline-block text-sm font-semibold text-[var(--green-700)] hover:underline">{t.openMap}</a>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.phone}</p>
              <p className="mt-2 text-lg"><a href={`tel:${activePhoneTel}`} className="text-[var(--ink)]">{n(activePhone)}</a> · <a href={`tel:${activePhone2}`} className="text-[var(--ink)]">{n(activePhone2)}</a></p>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.hours}</p>
              <p className="mt-2 text-[var(--ink-60)]">{hours}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {/* On the booking page itself, this is the real channel (WhatsApp) until a booking form exists. */}
              <a href={waLink(undefined, lang)} target="_blank" rel="noopener" className="rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.book}</a>
              <a href={`tel:${activePhoneTel}`} className="rounded-full border-2 border-[var(--green-500)] px-6 py-3 text-sm font-semibold text-[var(--green-700)]">{t.call} {n(activePhone)}</a>
              <a href={activeFb} target="_blank" rel="noopener" className="rounded-full px-6 py-3 text-sm font-semibold text-[var(--ink)] underline-offset-4 hover:underline">{t.fb}</a>
            </div>
          </div>
          <iframe src={activeMapEmbed} title={t.mapTitle} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" className="min-h-[420px] w-full rounded-3xl border-0" />
        </div>
      </section>
    </main>
  );
}
