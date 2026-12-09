"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, GraduationCap, CalendarCheck } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { bookingLink, BOOKING_ATTRS } from "@/lib/site";
import { DOCTOR_ROLES_BN } from "@/lib/copy";

export interface DoctorModalData {
  id?: string;
  slug?: string;
  name: string;
  initials: string;
  role_en?: string;
  role_bn?: string;
  role?: string;
  creds: string;
  bio_en?: string;
  bio_bn?: string;
  photo_url?: string;
  modal_photo_url?: string;
  is_lead?: boolean;
  lead?: boolean;
}

export default function DoctorModal({
  doctor,
  onClose,
  lang,
  index = 0,
}: {
  doctor: DoctorModalData | null;
  onClose: () => void;
  lang: Lang;
  index?: number;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!doctor) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [doctor, onClose]);

  if (!doctor || !mounted) return null;

  const role =
    lang === "bn"
      ? doctor.role_bn || DOCTOR_ROLES_BN[index] || doctor.role_en || doctor.role || ""
      : doctor.role_en || doctor.role || "";

  const brief =
    lang === "bn"
      ? doctor.bio_bn?.trim() || doctor.bio_en?.trim() || ""
      : doctor.bio_en?.trim() || doctor.bio_bn?.trim() || "";

  const displayPhoto = doctor.modal_photo_url?.trim() || doctor.photo_url?.trim() || "";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="doctor-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto md:overflow-hidden rounded-[2rem] border border-[var(--ink)]/10 bg-[var(--cream)] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === "bn" ? "বন্ধ করুন" : "Close modal"}
          className="absolute right-4 top-4 z-20 grid size-10 place-items-center rounded-full bg-white/90 text-[var(--ink)] shadow-md transition hover:scale-105 hover:bg-white"
        >
          <X className="size-5" />
        </button>

        <div className="grid md:grid-cols-[1.05fr_1fr]">
          {/* Left Side: Doctor Details, Degrees & Short Brief */}
          <div className="flex flex-col justify-between p-7 md:p-10">
            <div>
              {role && (
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--green-700)]">
                  {role}
                </p>
              )}

              <h2
                id="doctor-modal-title"
                className="font-display mt-2.5 text-2xl leading-tight text-[var(--plum-700)] md:text-4xl"
              >
                {doctor.name}
              </h2>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[var(--plum-600)]/15 bg-white/85 px-4 py-3 text-xs font-medium text-[var(--ink)] md:text-sm">
                <GraduationCap className="mt-0.5 size-4 shrink-0 text-[var(--plum-600)]" />
                <span lang="en">{doctor.creds}</span>
              </div>

              <div className="mt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-60)]">
                  {lang === "bn" ? "চিকিৎসক পরিচিতি" : "About the Specialist"}
                </p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--ink)]/85 md:text-[15px]">
                  {brief ||
                    (lang === "bn"
                      ? "ওয়ান স্মাইল ডেন্টাল লাউঞ্জ, উত্তরার বিশেষজ্ঞ দন্ত চিকিৎসক।"
                      : "Dental specialist at One Smile Dental Lounge, Uttara.")}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--ink)]/10">
              <a
                href={bookingLink(lang, doctor.name)}
                {...BOOKING_ATTRS}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--green-500)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--green-700)]"
              >
                <CalendarCheck className="size-4" />
                {lang === "bn" ? "অ্যাপয়েন্টমেন্ট নিন" : "Book consultation"}
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-5 py-3 text-sm font-semibold text-[var(--ink-60)] transition hover:bg-black/5 hover:text-[var(--ink)]"
              >
                {lang === "bn" ? "বন্ধ করুন" : "Close"}
              </button>
            </div>
          </div>

          {/* Right Side: Large Photo with Dental Chamber Equipment */}
          <div className="relative min-h-[340px] bg-[var(--plum-100)] md:min-h-[480px]">
            {displayPhoto ? (
              <img
                src={displayPhoto}
                alt={doctor.name}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="grid h-full min-h-[340px] place-items-center bg-gradient-to-br from-[var(--plum-100)] to-[#efe9df] p-8 text-center">
                <div>
                  <div className="mx-auto grid size-24 place-items-center rounded-full bg-white/80 text-3xl font-semibold text-[var(--plum-700)] shadow-sm">
                    {doctor.initials}
                  </div>
                  <p className="mt-3 text-xs font-medium text-[var(--plum-700)]/70">
                    {lang === "bn" ? "চেম্বার ফটো শীঘ্রই যুক্ত হবে" : "Chamber photo coming soon"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
