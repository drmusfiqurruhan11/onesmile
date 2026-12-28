"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, FileText, Gift, X } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { lp } from "@/lib/i18n";
import { getLocalizedText } from "@/lib/guides-helpers";

const DISMISS_KEY = "ons_freebie_popup_dismissed";

export interface PopupSettings {
  is_popup_enabled: boolean;
  is_mini_button_enabled?: boolean;
  scroll_trigger_percent: number;
  popup_badge_en: string;
  popup_badge_bn: string;
  popup_title_en: string;
  popup_title_bn: string;
  popup_subtitle_en: string;
  popup_subtitle_bn: string;
  popup_cta_en: string;
  popup_cta_bn: string;
}

export default function FreebiePopup({
  lang = "en",
  settings,
  alreadyUnlocked = false,
}: {
  lang?: Lang;
  settings?: PopupSettings;
  alreadyUnlocked?: boolean;
}) {
  const [pastThreshold, setPastThreshold] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const popupEnabled = Boolean(settings?.is_popup_enabled) && !alreadyUnlocked;
  const miniButtonEnabled = settings?.is_mini_button_enabled !== false;
  const triggerPercent = Math.min(90, Math.max(5, Number(settings?.scroll_trigger_percent) || 22));

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") {
        setDismissed(true);
      }
    } catch {
      // Ignore storage access errors
    }
    setHydrated(true);

    if (!popupEnabled && !miniButtonEnabled) return;

    const checkScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;

      const heroThreshold = Math.max(window.innerHeight * 0.85, 500);
      const percentThreshold = (docHeight * triggerPercent) / 100;
      const targetY = Math.max(heroThreshold, percentThreshold);

      if (scrollY >= targetY) {
        setPastThreshold(true);
      }
    };

    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [popupEnabled, miniButtonEnabled, triggerPercent]);

  if (!settings || !hydrated) return null;
  if (!popupEnabled && !miniButtonEnabled) return null;

  const badge = getLocalizedText(lang, settings.popup_badge_en, settings.popup_badge_bn, "Free Patient Gift");
  const title = getLocalizedText(lang, settings.popup_title_en, settings.popup_title_bn, "Free Dental Care PDF Guides");
  const subtitle = getLocalizedText(
    lang,
    settings.popup_subtitle_en,
    settings.popup_subtitle_bn,
    "Get doctor-prepared aftercare checklists for Root Canal, Implants & more."
  );
  const cta = getLocalizedText(lang, settings.popup_cta_en, settings.popup_cta_bn, "Get Free Guides");

  const targetHref = alreadyUnlocked
    ? lp(lang, "/free-guides/library")
    : lp(lang, "/free-guides");

  const miniLabel = alreadyUnlocked
    ? lang === "bn"
      ? "আমার PDF গাইড"
      : "My PDF Guides"
    : lang === "bn"
      ? "ফ্রি গাইড"
      : "Free Guides";

  const showPopupCard = popupEnabled && !dismissed && pastThreshold;
  const showMiniButton =
    miniButtonEnabled &&
    ((alreadyUnlocked && pastThreshold) ||
      (dismissed && !alreadyUnlocked) ||
      (!popupEnabled && pastThreshold));

  const handleClose = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage access errors
    }
  };

  return (
    <>
      {/* Full Slide-in Popup Card (only for non-unlocked visitors who haven't dismissed) */}
      {popupEnabled && !dismissed && (
        <aside
          aria-label={title}
          className={`fixed right-3 z-40 w-[calc(100vw-1.5rem)] max-w-[340px] bottom-[82px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:right-6 lg:bottom-6 ${
            showPopupCard
              ? "translate-x-0 opacity-100 pointer-events-auto"
              : "translate-x-[120%] opacity-0 pointer-events-none"
          }`}
        >
          <div className="relative overflow-hidden rounded-3xl border border-[var(--plum-700)]/15 bg-white p-5 shadow-[0_24px_60px_-16px_rgba(42,26,74,0.32)]">
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[var(--plum-700)] via-[var(--plum-600)] to-[var(--green-500)]"
            />

            <button
              type="button"
              onClick={handleClose}
              aria-label={lang === "bn" ? "পপ-আপ বন্ধ করুন" : "Close popup"}
              className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full text-[var(--ink-60)] transition hover:bg-[var(--cream)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3.5 pr-6">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--plum-100)] text-[var(--plum-700)]">
                <Gift className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--green-100)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--green-700)]">
                  <FileText className="h-3 w-3" />
                  {badge}
                </span>
                <h3 className="font-display mt-2 text-lg font-semibold leading-snug text-[var(--plum-700)]">
                  {title}
                </h3>
              </div>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-60)] sm:text-[13px]">
              {subtitle}
            </p>

            <div className="mt-4 flex items-center gap-2">
              <Link
                href={targetHref}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--green-500)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--green-700)]"
              >
                {cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </aside>
      )}

      {/* Compact Minimized Floating Gift Pill (shown after dismiss, when popup off, or for unlocked users) */}
      {miniButtonEnabled && (
        <Link
          href={targetHref}
          aria-label={miniLabel}
          className={`fixed right-3 z-40 bottom-[82px] inline-flex items-center gap-2 rounded-full border border-[var(--plum-700)]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[var(--plum-700)] shadow-[0_14px_34px_-10px_rgba(42,26,74,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[var(--plum-100)] sm:right-6 sm:text-sm lg:bottom-6 ${
            showMiniButton
              ? "translate-y-0 opacity-100 pointer-events-auto"
              : "translate-y-6 opacity-0 pointer-events-none"
          }`}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--plum-700)] text-white">
            <Gift className="h-3.5 w-3.5" />
          </span>
          <span>{miniLabel}</span>
        </Link>
      )}
    </>
  );
}
