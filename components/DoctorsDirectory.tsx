"use client";

import { useState } from "react";
import Link from "next/link";
import { lp, type Lang } from "@/lib/i18n";
import { DOCTOR_ROLES_BN, tr } from "@/lib/copy";
import { docSlug } from "@/components/doctors-data";
import DoctorModal from "@/components/DoctorModal";

export default function DoctorsDirectory({
  lang,
  doctors,
}: {
  lang: Lang;
  doctors: any[];
}) {
  const t = tr(lang);
  const [selected, setSelected] = useState<{ doctor: any; index: number } | null>(null);

  return (
    <>
      <ul className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2">
        {doctors.map((d, i) => {
          const isLead = Boolean(d.is_lead ?? d.lead);
          const role =
            lang === "bn"
              ? d.role_bn || DOCTOR_ROLES_BN[i] || d.role_en || d.role
              : d.role_en || d.role;

          return (
            <li
              key={d.slug || d.name}
              id={d.slug || docSlug(d.name)}
              className="group flex scroll-mt-28 gap-5 rounded-3xl bg-[var(--cream)] p-6 transition hover:shadow-md md:p-8"
            >
              {isLead ? (
                <Link
                  href={lp(lang, "/our-story")}
                  aria-label={d.name}
                  className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--green-100)] text-xl font-semibold text-[var(--plum-700)] transition group-hover:ring-4 group-hover:ring-[var(--plum-600)]/20 md:size-24"
                >
                  {d.photo_url ? (
                    <img src={d.photo_url} alt={d.name} className="size-full object-cover" />
                  ) : (
                    d.initials
                  )}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelected({ doctor: d, index: i })}
                  aria-label={d.name}
                  className="grid size-20 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full bg-[var(--green-100)] text-xl font-semibold text-[var(--plum-700)] transition group-hover:ring-4 group-hover:ring-[var(--plum-600)]/20 md:size-24"
                >
                  {d.photo_url ? (
                    <img src={d.photo_url} alt={d.name} className="size-full object-cover" />
                  ) : (
                    d.initials
                  )}
                </button>
              )}

              <div>
                <h2 className="text-xl font-semibold text-[var(--ink)]">
                  {isLead ? (
                    <Link href={lp(lang, "/our-story")} className="underline-offset-4 hover:underline">
                      {d.name}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelected({ doctor: d, index: i })}
                      className="cursor-pointer text-left underline-offset-4 hover:underline"
                    >
                      {d.name}
                    </button>
                  )}
                </h2>
                <p className="text-sm font-medium text-[var(--green-700)]">{role}</p>
                <p className="mt-2 text-sm text-[var(--ink-60)]" lang="en">
                  {d.creds}
                </p>

                {isLead ? (
                  <Link
                    href={lp(lang, "/our-story")}
                    className="mt-4 inline-block text-sm font-semibold text-[var(--ink)] underline-offset-4 hover:underline"
                  >
                    {t.docPage.journey}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelected({ doctor: d, index: i })}
                    className="mt-4 inline-block cursor-pointer text-sm font-semibold text-[var(--plum-700)] underline-offset-4 hover:underline"
                  >
                    {lang === "bn" ? "ডাক্তারের বিস্তারিত দেখুন →" : "View specialist profile →"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <DoctorModal
        doctor={selected?.doctor || null}
        index={selected?.index}
        lang={lang}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
