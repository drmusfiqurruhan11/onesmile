"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { lp } from "@/lib/i18n";
import type { DbFreebieGuide } from "@/lib/data/db";
import {
  formatBytes,
  getGuideCategoryLabel,
  getLocalizedText,
} from "@/lib/guides-helpers";

export default function GuideLibraryClient({
  lang = "en",
  title,
  subtitle,
  visitorName,
  guides,
}: {
  lang?: Lang;
  title: string;
  subtitle: string;
  visitorName?: string;
  guides: DbFreebieGuide[];
}) {
  const isBn = lang === "bn";
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [previewGuide, setPreviewGuide] = useState<DbFreebieGuide | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewGuide(null);
    };
    if (previewGuide) {
      document.addEventListener("keydown", onKey);
      document.documentElement.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [previewGuide]);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(guides.map((g) => g.category).filter(Boolean)));
    return uniq;
  }, [guides]);

  const filteredGuides = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return guides.filter((g) => {
      if (selectedCategory !== "all" && g.category !== selectedCategory) return false;
      if (!term) return true;
      const tEn = (g.title_en || "").toLowerCase();
      const tBn = (g.title_bn || "").toLowerCase();
      const dEn = (g.description_en || "").toLowerCase();
      const dBn = (g.description_bn || "").toLowerCase();
      return tEn.includes(term) || tBn.includes(term) || dEn.includes(term) || dBn.includes(term);
    });
  }, [guides, selectedCategory, searchTerm]);

  const copy = isBn
    ? {
        backHome: "হোম পেজে ফিরুন",
        unlocked: "৭ দিনের জন্য আনলক করা হয়েছে",
        greeting: visitorName ? `স্বাগতম, ${visitorName}` : "স্বাগতম",
        all: "সব গাইড",
        searchPlaceholder: "গাইড খুঁজুন...",
        preview: "প্রিভিউ",
        download: "ডাউনলোড",
        openTab: "নতুন ট্যাবে খুলুন",
        pages: "পৃষ্ঠা",
        emptyTitle: "এখনো কোনো PDF গাইড আপলোড করা হয়নি",
        emptyDesc: "আমাদের ডাক্তাররা শীঘ্রই এখানে প্রয়োজনীয় আফটারকেয়ার গাইড যুক্ত করবেন। অনুগ্রহ করে পরে আবার দেখুন।",
        noMatch: "আপনার সার্চের সাথে মিলে এমন কোনো গাইড পাওয়া যায়নি।",
        mobileHint: "মোবাইলে প্রিভিউ দেখতে সমস্যা হলে \"নতুন ট্যাবে খুলুন\" অথবা সরাসরি ডাউনলোড বাটনে ট্যাপ করুন।",
      }
    : {
        backHome: "Back to Home",
        unlocked: "Unlocked for 7 days",
        greeting: visitorName ? `Welcome, ${visitorName}` : "Welcome",
        all: "All Guides",
        searchPlaceholder: "Search guides...",
        preview: "Preview",
        download: "Download",
        openTab: "Open in new tab",
        pages: "pages",
        emptyTitle: "No PDF guides available yet",
        emptyDesc: "Our doctors are preparing helpful aftercare checklists. Please check back shortly.",
        noMatch: "No guides matched your filter.",
        mobileHint: 'On mobile browsers, if preview does not render inline, tap "Open in new tab" or Download.',
      };

  return (
    <main className="min-h-screen bg-[var(--ivory)] pt-[92px] pb-28 md:pt-[116px] md:pb-24">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={lp(lang, "/")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-60)] transition hover:text-[var(--plum-700)]"
          >
            <ArrowLeft className="h-4 w-4" />
            {copy.backHome}
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
            <CalendarClock className="h-3.5 w-3.5" />
            {copy.unlocked}
          </span>
        </div>

        {/* Hero Header */}
        <div className="mt-6 rounded-[2rem] border border-[var(--plum-700)]/10 bg-white p-6 shadow-sm sm:p-8 md:p-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--green-700)]">
                <Sparkles className="h-3.5 w-3.5" />
                {copy.greeting}
              </p>
              <h1 className="font-display mt-2 text-3xl font-semibold text-[var(--plum-700)] sm:text-4xl">
                {title}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-60)] sm:text-base">
                {subtitle}
              </p>
            </div>
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--plum-100)] text-[var(--plum-700)]">
              <FileText className="h-7 w-7" />
            </div>
          </div>

          {/* Search & Category filters */}
          {guides.length > 0 && (categories.length > 1 || guides.length > 3) && (
            <div className="mt-6 flex flex-col gap-3 border-t border-[var(--ink)]/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
              {categories.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      selectedCategory === "all"
                        ? "bg-[var(--plum-700)] text-white"
                        : "bg-[var(--cream)] text-[var(--ink)] hover:bg-[var(--plum-100)]"
                    }`}
                  >
                    {copy.all} ({guides.length})
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        selectedCategory === cat
                          ? "bg-[var(--plum-700)] text-white"
                          : "bg-[var(--cream)] text-[var(--ink)] hover:bg-[var(--plum-100)]"
                      }`}
                    >
                      {getGuideCategoryLabel(cat, lang)}
                    </button>
                  ))}
                </div>
              )}

              {guides.length > 3 && (
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-60)]" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={copy.searchPlaceholder}
                    className="w-full rounded-full border border-[var(--ink)]/15 bg-[var(--ivory)] py-2 pl-10 pr-4 text-xs text-[var(--ink)] outline-none focus:border-[var(--green-500)] focus:bg-white"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Guides Grid */}
        {guides.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-[var(--ink)]/20 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--green-100)] text-[var(--green-700)]">
              <FileText className="h-7 w-7" />
            </div>
            <h2 className="font-display mt-4 text-xl font-semibold text-[var(--plum-700)]">
              {copy.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--ink-60)]">
              {copy.emptyDesc}
            </p>
          </div>
        ) : filteredGuides.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-[var(--ink)]/10 bg-white px-6 py-14 text-center text-sm text-[var(--ink-60)]">
            {copy.noMatch}
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGuides.map((guide) => {
              const gTitle = getLocalizedText(lang, guide.title_en, guide.title_bn, "Dental Care Guide");
              const gDesc = getLocalizedText(lang, guide.description_en, guide.description_bn, "");
              const downloadUrl = `/api/guides/${guide.id}/file?mode=download`;

              return (
                <article
                  key={guide.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--ink)]/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-20px_rgba(42,26,74,0.22)]"
                >
                  {/* Clean Branded Card Header */}
                  <div className="flex items-center justify-between bg-[var(--cream)] px-5 py-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[var(--plum-700)] shadow-sm">
                      <FileText className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[var(--green-700)] shadow-sm">
                      {getGuideCategoryLabel(guide.category, lang)}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-display text-lg font-semibold leading-snug text-[var(--plum-700)]">
                      {gTitle}
                    </h2>
                    {gDesc && (
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ink-60)]">
                        {gDesc}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-medium text-[var(--ink-60)]">
                      <span className="rounded-full bg-[var(--ivory)] px-2.5 py-0.5 border border-[var(--ink)]/10">
                        PDF · {formatBytes(guide.file_size_bytes)}
                      </span>
                      {guide.page_count ? (
                        <span className="rounded-full bg-[var(--ivory)] px-2.5 py-0.5 border border-[var(--ink)]/10">
                          {guide.page_count} {copy.pages}
                        </span>
                      ) : null}
                    </div>

                    {/* Actions */}
                    <div className="mt-5 grid grid-cols-2 gap-2.5 pt-4 border-t border-[var(--ink)]/10">
                      <button
                        type="button"
                        onClick={() => setPreviewGuide(guide)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--plum-700)]/20 bg-white px-3 py-2.5 text-xs font-semibold text-[var(--plum-700)] transition hover:bg-[var(--plum-100)]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {copy.preview}
                      </button>
                      <a
                        href={downloadUrl}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--green-500)] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--green-700)]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {copy.download}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* PDF Preview Modal */}
      {previewGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setPreviewGuide(null)}
        >
          <div
            className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ink)]/10 bg-[var(--cream)] px-5 py-3.5">
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display text-base font-semibold text-[var(--plum-700)] sm:text-lg">
                  {getLocalizedText(lang, previewGuide.title_en, previewGuide.title_bn, "PDF Preview")}
                </h3>
                <p className="text-[11px] text-[var(--ink-60)]">{copy.mobileHint}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/guides/${previewGuide.id}/file?mode=preview`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink)]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--ivory)]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{copy.openTab}</span>
                </a>
                <a
                  href={`/api/guides/${previewGuide.id}/file?mode=download`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--green-500)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--green-700)]"
                >
                  <Download className="h-3.5 w-3.5" />
                  {copy.download}
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewGuide(null)}
                  aria-label="Close preview"
                  className="grid h-8 w-8 place-items-center rounded-full text-[var(--ink-60)] hover:bg-white hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* PDF Frame */}
            <div className="flex-1 bg-neutral-100">
              <iframe
                src={`/api/guides/${previewGuide.id}/file?mode=preview#toolbar=1`}
                title={previewGuide.title_en}
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
