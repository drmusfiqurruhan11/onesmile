"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";

/* Big scroll-driven text reveal: each word lights up as you scroll.
   Words marked with * get a full-height green brush-stroke highlight that sweeps left to right.
   Inline styles only (no Tailwind restart needed). */
const COPIES: Record<string, Record<Lang, string>> = {
  "root-canal": {
    en: "We prioritise your *comfort* with effective *local* *anaesthesia.*",
    bn: "কার্যকর লোকাল *অ্যানেস্থেশিয়ায়* আপনার *আরামই* আমাদের *অগ্রাধিকার।*",
  },
  "dental-implants": {
    en: "Not a denture. A *real* tooth, *fixed* for *years.*",
    bn: "খোলা-পরার দাঁত না। *আসল* দাঁতের মতো, *স্থায়ী* দাঁত।",
  },
};

// Rough, full-height brush-stroke shape in brand green #93B03C.
const BRUSH = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" preserveAspectRatio="none"><path fill="#93B03C" d="M6 14 C40 6 90 10 130 7 C160 5 185 8 196 12 C199 30 194 50 198 70 C199 82 196 90 190 93 C150 97 110 92 70 95 C45 97 22 96 8 92 C2 80 5 62 2 46 C1 32 3 22 6 14 Z"/></svg>'
)}")`;

export default function PainlessReveal({ lang, slug = "root-canal" }: { lang: Lang; slug?: string }) {
  const COPY = COPIES[slug] ?? COPIES["root-canal"];
  const ref = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  const words = COPY[lang].split(" ");

  useEffect(() => {
    const on = () => {
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setP(Math.min(1, Math.max(0, -r.top / (total * 0.85))));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);

  return (
    <section ref={ref} style={{ height: "260vh", position: "relative", background: "var(--cream, #faf8f3)" }}>
      <div style={{ position: "sticky", top: 0, height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "96px 16px 80px" }}>
        <h2 className="font-display" style={{ maxWidth: 1100, margin: 0, fontSize: "clamp(2.9rem, 11.5vw, 6.5rem)", lineHeight: 1.12, color: "var(--plum-700)", letterSpacing: "-0.01em" }}>
          {words.map((w, i) => {
            const hi = w.includes("*");
            const text = w.replace(/\*/g, "");
            const k = Math.min(1, Math.max(0, (p - i / words.length) * words.length));
            return (
              <span key={i} style={{ display: "inline-block", marginRight: "0.25em", opacity: 0.12 + 0.88 * k, transform: `translateY(${(1 - k) * 18}px)`, transition: "opacity .15s linear, transform .15s linear" }}>
                {hi ? (
                  <span style={{
                    display: "inline-block", padding: "0 0.12em", margin: "0 -0.12em",
                    backgroundImage: BRUSH, backgroundRepeat: "no-repeat", backgroundPosition: "left center",
                    backgroundSize: `${k * 100}% 100%`, transition: "background-size .2s linear",
                  }}>{text}</span>
                ) : text}
              </span>
            );
          })}
        </h2>
      </div>
    </section>
  );
}
