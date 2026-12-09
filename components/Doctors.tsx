"use client";
import { useLang } from "@/lib/useLang";
import { lp } from "@/lib/i18n";
import { tr, DOCTOR_ROLES_BN } from "@/lib/copy";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { docSlug, DOCTORS } from "./doctors-data";
import AutoScroller from "./AutoScroller";
import DoctorModal from "./DoctorModal";

gsap.registerPlugin(ScrollTrigger);
const RING = ["var(--plum-100)", "#efe9df"];

/* Circle-portrait specialist carousel (ref: video "Our Specialist"). Swipe on mobile, arrows on desktop. */
export default function Doctors({ doctors }: { doctors?: any[] }) {
  const lang = useLang();
  const t = tr(lang).doctors;
  const root = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<{ doctor: any; index: number } | null>(null);
  const list = doctors && doctors.length > 0 ? doctors : DOCTORS;
  useGSAP(
    () => {
      gsap.from(".doc", { y: 60, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 75%" } });
    },
    { scope: root }
  );

  return (
    <section id="doctors" ref={root} className="relative overflow-hidden bg-[var(--cream)] pb-20 pt-28 md:pb-28">
      <div className="relative mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-[var(--plum-600)]">{t.eyebrow}</p>
            <h2 className="font-display mt-3 text-4xl text-[var(--plum-700)] md:text-5xl">{t.h}</h2>
          </div>
        </div>
      </div>
      <AutoScroller className="mt-12" tone="plum" labels={[t.prev, t.next]} rowClassName="gap-6 px-4 pb-4 md:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        {list.map((d, i) => {
          const isLead = Boolean(d.is_lead ?? d.lead);
          const role = lang === "bn" ? (d.role_bn || DOCTOR_ROLES_BN[i] || d.role_en || d.role) : (d.role_en || d.role);
          const portraitContent = d.photo_url ? (
            <img
              src={d.photo_url}
              alt={d.name}
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            d.initials
          );

          return (
            <article key={d.slug || d.name} className="doc group w-[220px] shrink-0 snap-start text-center md:w-[280px]">
              {isLead ? (
                <Link
                  href={lp(lang, "/our-story")}
                  aria-label={d.name}
                  className="mx-auto grid aspect-square w-full place-items-center overflow-hidden rounded-full text-2xl font-semibold text-[var(--plum-700)] ring-0 transition-all duration-300 group-hover:ring-4 group-hover:ring-[var(--plum-600)]/25"
                  style={{ background: RING[i % RING.length] }}
                >
                  {portraitContent}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelected({ doctor: d, index: i })}
                  aria-label={d.name}
                  className="mx-auto grid aspect-square w-full cursor-pointer place-items-center overflow-hidden rounded-full text-2xl font-semibold text-[var(--plum-700)] ring-0 transition-all duration-300 group-hover:ring-4 group-hover:ring-[var(--plum-600)]/25"
                  style={{ background: RING[i % RING.length] }}
                >
                  {portraitContent}
                </button>
              )}

              {isLead && <span className="mt-4 inline-block rounded-full bg-[var(--plum-600)] px-3 py-1 text-[11px] font-semibold text-white">{t.lead}</span>}

              <h3 className={`font-semibold text-[var(--plum-700)] ${isLead ? "mt-2" : "mt-4"}`}>
                {isLead ? (
                  <Link href={lp(lang, "/our-story")} className="underline-offset-4 hover:underline">
                    {d.name}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelected({ doctor: d, index: i })}
                    className="cursor-pointer underline-offset-4 hover:underline"
                  >
                    {d.name}
                  </button>
                )}
              </h3>
              <p className="text-sm text-[var(--plum-600)]">{role}</p>
              <p className="mt-1 text-xs text-[var(--ink-60)]">{d.creds}</p>
            </article>
          );
        })}
      </AutoScroller>
      <div className="mx-auto mt-8 max-w-7xl px-4 md:px-8">
        <Link href={lp(lang, "/doctors")} className="text-sm font-semibold text-[var(--plum-600)] underline-offset-4 hover:underline">{t.all}</Link>
      </div>

      <DoctorModal
        doctor={selected?.doctor || null}
        index={selected?.index}
        lang={lang}
        onClose={() => setSelected(null)}
      />
    </section>
  );
}
