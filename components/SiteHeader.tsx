"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X, Phone, CalendarCheck } from "lucide-react";
import { usePathname } from "next/navigation";
import { PHONE, PHONE_TEL, SERVICES, localService, bookingLink, BOOKING_ATTRS } from "@/lib/site";
import { useLang } from "@/lib/useLang";
import { lp, otherLangPath } from "@/lib/i18n";
import { tr } from "@/lib/copy";

/* Global sticky header: logo · Services ▾ · About ▾ · Gallery · Reviews · Contact · [Book appointment].
   Solid white once you scroll. Mobile: hamburger + accordions, plus a fixed Call | WhatsApp bar. */
export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [acc, setAcc] = useState<string | null>(null);
  const lang = useLang();
  const t = tr(lang).nav;
  const path = usePathname() || "/";
  if (path.startsWith("/admin")) return null;
  // Only the home page has a hero designed for a see-through header; every other page (incl. photo covers) gets the solid white bar so the menu stays readable.
  const isHome = path === "/" || path === "/bn";
  const NAV = [
    { label: t.services, key: "s", href: lp(lang, "/services"), children: SERVICES.map((x) => ({ label: localService(x, lang).name, href: lp(lang, `/services/${x.slug}`) })) },
    { label: t.about, key: "a", href: lp(lang, "/our-story"), children: [{ label: t.story, href: lp(lang, "/our-story") }, { label: t.doctors, href: lp(lang, "/doctors") }] },
    { label: t.gallery, key: "g", href: lp(lang, "/gallery") },
    { label: t.reviews, key: "r", href: lp(lang, "/reviews") },
    { label: t.contact, key: "c", href: lp(lang, "/contact") },
  ];
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { document.documentElement.style.overflow = open ? "hidden" : ""; }, [open]);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${scrolled || open || !isHome ? "bg-white shadow-[0_1px_0_rgba(28,23,38,0.08)]" : "bg-transparent"}`}>
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 md:h-[84px] md:px-8">
          <Link href={lp(lang, "/")} aria-label="One Smile Dental Lounge, home" onClick={() => setOpen(false)}>
            <img src="/brand/logo.png" alt="One Smile Dental Lounge" className="h-10 w-auto md:h-12" />
          </Link>

          <nav className="hidden items-center gap-1 text-sm font-medium text-[var(--ink)] lg:flex">
            {NAV.map((n) =>
              n.children ? (
                <div key={n.key} className="group relative">
                  <Link href={n.href} className="flex items-center gap-1 rounded-full px-3 py-2 hover:bg-[var(--green-100)]">
                    {n.label} <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
                  </Link>
                  <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition-opacity duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    <ul className={`rounded-2xl border border-[var(--ink)]/10 bg-white p-2 shadow-[0_20px_40px_rgba(28,23,38,0.12)] ${n.children.length > 4 ? "grid w-[34rem] grid-cols-2" : "w-60"}`}>
                      {n.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="block rounded-xl px-3 py-2.5 hover:bg-[var(--green-100)]">{c.label}</Link>
                        </li>
                      ))}
                      {n.key === "s" && (
                        <li className="col-span-2 mt-1 border-t border-[var(--ink)]/10 pt-1">
                          <Link href={lp(lang, "/services")} className="block rounded-xl px-3 py-2.5 font-semibold text-[var(--green-700)] hover:bg-[var(--green-100)]">{t.allServices}</Link>
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              ) : (
                <Link key={n.key} href={n.href} className="rounded-full px-3 py-2 hover:bg-[var(--green-100)]">{n.label}</Link>
              )
            )}
          </nav>

          <div className="flex items-center gap-2">
            <Link href={otherLangPath(path)} hrefLang={lang === "en" ? "bn" : "en"} className="rounded-full border border-[var(--ink)]/15 px-3 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--green-100)]">{t.lang}</Link>
            <a href={bookingLink(lang)} {...BOOKING_ATTRS} className="hidden rounded-full bg-[var(--green-500)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--green-700)] sm:inline-block">{t.book}</a>
            <button onClick={() => setOpen(!open)} aria-label={open ? t.close : t.open} aria-expanded={open} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--ink)]/15 text-[var(--ink)] lg:hidden">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* mobile menu */}
        {open && (
          <nav className="h-[calc(100svh-72px)] overflow-y-auto bg-white px-4 pb-28 lg:hidden">
            {NAV.map((n) => (
              <div key={n.key} className="border-b border-[var(--ink)]/10">
                {n.children ? (
                  <>
                    <button onClick={() => setAcc(acc === n.key ? null : n.key)} aria-expanded={acc === n.key} className="flex w-full items-center justify-between py-4 text-lg text-[var(--ink)]">
                      {n.label} <ChevronDown className={`h-5 w-5 transition-transform ${acc === n.key ? "rotate-180" : ""}`} />
                    </button>
                    {acc === n.key && (
                      <ul className="pb-3">
                        {n.children.map((c) => (
                          <li key={c.href}><Link href={c.href} onClick={() => setOpen(false)} className="block py-2.5 pl-3 text-[var(--ink-60)]">{c.label}</Link></li>
                        ))}
                        {n.key === "s" && <li><Link href={lp(lang, "/services")} onClick={() => setOpen(false)} className="block py-2.5 pl-3 font-semibold text-[var(--green-700)]">{t.allServices}</Link></li>}
                      </ul>
                    )}
                  </>
                ) : (
                  <Link href={n.href} onClick={() => setOpen(false)} className="block py-4 text-lg text-[var(--ink)]">{n.label}</Link>
                )}
              </div>
            ))}
          </nav>
        )}
      </header>

      {/* mobile sticky booking bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-[var(--ink)]/10 bg-white p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
        <a href={`tel:${PHONE_TEL}`} className="flex items-center justify-center gap-2 rounded-full border-2 border-[var(--green-500)] py-3 text-sm font-semibold text-[var(--green-700)]">
          <Phone className="h-4 w-4" /> {t.call}
        </a>
        <a href={bookingLink(lang)} {...BOOKING_ATTRS} className="flex items-center justify-center gap-2 rounded-full bg-[var(--green-500)] py-3 text-sm font-semibold text-white">
          <CalendarCheck className="h-4 w-4" /> {t.book}
        </a>
        <span className="sr-only">Phone {PHONE}</span>
      </div>
    </>
  );
}
