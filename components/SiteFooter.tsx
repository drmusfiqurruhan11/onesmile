"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SERVICES, MAP_LINK, ADDRESS, PHONE, PHONE_2, PHONE_TEL, FACEBOOK, waLink, localService } from "@/lib/site";
import { useLang } from "@/lib/useLang";
import { lp } from "@/lib/i18n";
import { toBn, tr } from "@/lib/copy";

/* 1 · GREEN · global footer (in layout), follows the page language. */
export default function SiteFooter() {
  const path = usePathname() || "/";
  if (path.startsWith("/admin")) return null;
  const lang = useLang();
  const t = tr(lang);
  const f = t.footer;
  const col = "text-[var(--ink)]/80 hover:text-[var(--ink)]";
  const n = (x: string) => (lang === "bn" ? toBn(x) : x);
  return (
    <footer className="bg-[var(--green-500)] px-4 pb-24 pt-16 text-[var(--ink)] md:px-8 lg:pb-12">
      <div className="mx-auto max-w-7xl">
        <p className="font-display max-w-3xl text-3xl md:text-5xl">{f.slogan1} <span className="text-white">{f.slogan2}</span></p>
        <div className="mt-12 grid gap-10 border-t border-[var(--ink)]/20 pt-10 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <img src="/brand/logo-white.png" alt="One Smile Dental Lounge" className="h-12 w-auto" />
            <p className="mt-4 max-w-xs text-[var(--ink)]/80">{f.about}</p>
          </div>
          <div>
            <p className="font-semibold">{f.services}</p>
            <ul className="mt-3 space-y-2">{SERVICES.map((x) => <li key={x.slug}><Link className={col} href={lp(lang, `/services/${x.slug}`)}>{localService(x, lang).name}</Link></li>)}</ul>
          </div>
          <div>
            <p className="font-semibold">{f.clinic}</p>
            <ul className="mt-3 space-y-2">
              <li><Link className={col} href={lp(lang, "/our-story")}>{t.nav.story}</Link></li>
              <li><Link className={col} href={lp(lang, "/doctors")}>{t.nav.doctors}</Link></li>
              <li><Link className={col} href={lp(lang, "/gallery")}>{f.gallery}</Link></li>
              <li><Link className={col} href={lp(lang, "/reviews")}>{f.reviews}</Link></li>
              <li><Link className={col} href={lp(lang, "/free-guides")}>{lang === "bn" ? "ফ্রি PDF গাইড" : "Free PDF Guides"}</Link></li>
              <li><Link className={col} href={lp(lang, "/contact")}>{f.contact}</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold">{f.visit}</p>
            <ul className="mt-3 space-y-2">
              <li><a className={col} href={MAP_LINK} target="_blank" rel="noopener" lang="en">{ADDRESS}</a></li>
              <li><a className={col} href={`tel:${PHONE_TEL}`}>{n(PHONE)}</a> · <a className={col} href="tel:+8801970077399">{n(PHONE_2)}</a></li>
              <li><a className={col} href={waLink(undefined, lang)} target="_blank" rel="noopener">WhatsApp</a> · <a className={col} href={FACEBOOK} target="_blank" rel="noopener">Facebook</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-[var(--ink)]/20 pt-6 text-xs text-[var(--ink)]/70">© {n(String(new Date().getFullYear()))} One Smile Dental Lounge</div>
      </div>
    </footer>
  );
}
