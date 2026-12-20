"use client";
import { useEffect, useRef, useState } from "react";
import { Crown, Hammer, ShieldAlert, Frown, Move, CircleDashed, Snowflake, CircleDot, UtensilsCrossed, Zap, Check, Moon, Flame, Droplet, Wind, type LucideIcon } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { bookingLink, BOOKING_ATTRS } from "@/lib/site";
import { toBn } from "@/lib/copy";

/* "Is this happening to you?" — a tap-to-check symptom list on a solid purple block.
   Why: plain text cards were scrolled past. A colour break + "tap what matches" makes people stop,
   and the WhatsApp message carries the symptoms they ticked.
   Cards rise in one by one; while nothing is ticked, a soft green highlight walks across them. */
type Item = { icon: LucideIcon; anim: string; en: string; bn: string };
type Copy = { h: string; tap: string; none: string; some: (n: string) => string; foot: string; cta: string; ctaSome: string};
type Page = { en: Copy; bn: Copy; items: Item[] };

const PAGES: Record<string, Page> = {
  fillings: {
    en: {
      h: "Is this happening to you?", tap: "Tap the ones that match you.",
      none: "A small cavity means a small filling, not a root canal.",
      some: (n) => `${n} of 4 match. Worth a quick check-up while it is still small.`,
      foot: "A small cavity means a small filling, not a root canal.",
      cta: "Ask about a check-up", ctaSome: "Send these to reception",
    },
    bn: {
      h: "আপনার কি এমন হচ্ছে?", tap: "যেগুলো আপনার সাথে মেলে, চাপুন।",
      none: "ছোট ক্যাভিটি মানে ছোট ফিলিং, রুট ক্যানাল নয়।",
      some: (n) => `৪টির মধ্যে ${n}টি মিলেছে। ক্যাভিটি ছোট থাকতেই একবার দেখিয়ে নিন।`,
      foot: "ছোট ক্যাভিটি মানে ছোট ফিলিং, রুট ক্যানাল নয়।",
      cta: "চেক-আপের জন্য জানতে চাই", ctaSome: "লক্ষণগুলো রিসেপশনে পাঠান",
    },
    items: [
      { icon: Snowflake, anim: "symSpin", en: "Cold, sweet or sour food makes a tooth sting", bn: "ঠান্ডা, মিষ্টি বা টক খেলে দাঁত শিরশির করে" },
      { icon: CircleDot, anim: "symPulse", en: "A brown or black spot on a tooth", bn: "দাঁতে বাদামি বা কালো দাগ" },
      { icon: UtensilsCrossed, anim: "symTilt", en: "Food keeps getting stuck in the same place", bn: "একই জায়গায় বারবার খাবার আটকে যায়" },
      { icon: Zap, anim: "symBlink", en: "A sharp twinge when you bite down", bn: "কামড় দিলে হঠাৎ চিনচিনে ব্যথা" },
    ],
  },
  "root-canal": {
    en: {
      h: "Is this happening to you?", tap: "Tap the ones that match you.",
      none: "Not every toothache needs a root canal. A clinical exam and, when needed, an X-ray help us decide the right treatment.",
      some: (n) => `${n} of 4 match. Don't wait. Saving the tooth is easier early.`,
      foot: "Not every toothache needs a root canal.",
      cta: "Ask about a check-up", ctaSome: "Send these to reception",
    },
    bn: {
      h: "আপনার কি এমন হচ্ছে?", tap: "যেগুলো মেলে, চাপুন।",
      none: "সব দাঁতব্যথায় রুট ক্যানাল লাগে না। ক্লিনিক্যাল পরীক্ষা ও প্রয়োজনীয় এক্স-রের মাধ্যমে চিকিৎসা নির্ধারণ করা হয়।",
      some: (n) => `৪টির মধ্যে ${n}টি মিলেছে। দেরি করবেন না, আগে এলে দাঁত বাঁচানো সহজ।`,
      foot: "সব দাঁতব্যথায় রুট ক্যানাল লাগে না।",
      cta: "চেক-আপের জন্য জানতে চাই", ctaSome: "লক্ষণগুলো রিসেপশনে পাঠান",
    },
    items: [
      { icon: Moon, anim: "symPulse", en: "Tooth pain that wakes you up at night", bn: "রাতে দাঁতব্যথায় ঘুম ভেঙে যায়" },
      { icon: Flame, anim: "symBlink", en: "Hot food or tea makes the pain linger", bn: "গরম খেলে ব্যথা অনেকক্ষণ থাকে" },
      { icon: Droplet, anim: "symTilt", en: "Swollen gum or a pimple near the tooth", bn: "দাঁতের পাশে মাড়ি ফোলা বা ফুসকুড়ি" },
      { icon: CircleDot, anim: "symPulse", en: "The tooth is turning dark", bn: "দাঁত কালচে হয়ে যাচ্ছে" },
    ],
  },
  "crowns-bridges": {
    en: {
      h: "Is this happening to you?", tap: "Tap the ones that match you.",
      none: "Not every tooth needs a cap. A quick check tells us.",
      some: (n) => `${n} of 4 match. A cap or bridge could protect your tooth.`,
      foot: "Not every tooth needs a cap.",
      cta: "Ask about a check-up", ctaSome: "Send these to reception",
    },
    bn: {
      h: "আপনার কি এমন হচ্ছে?", tap: "যেগুলো মেলে, চাপুন।",
      none: "সব দাঁতে ক্যাপ লাগে না। একবার দেখলেই বোঝা যায়।",
      some: (n) => `৪টির মধ্যে ${n}টি মিলেছে। ক্যাপ বা ব্রিজে দাঁতটা বাঁচতে পারে।`,
      foot: "সব দাঁতে ক্যাপ লাগে না।",
      cta: "চেক-আপের জন্য জানতে চাই", ctaSome: "লক্ষণগুলো রিসেপশনে পাঠান",
    },
    items: [
      { icon: Hammer, anim: "symTilt", en: "A tooth broke or cracked", bn: "দাঁত ভেঙেছে বা ফেটে গেছে" },
      { icon: Crown, anim: "symPulse", en: "Root canal done, cap still pending", bn: "রুট ক্যানাল হয়েছে, ক্যাপ বাকি" },
      { icon: ShieldAlert, anim: "symBlink", en: "A big old filling, the tooth feels weak", bn: "বড় পুরোনো ফিলিং, দাঁত দুর্বল লাগে" },
      { icon: CircleDashed, anim: "symPulse", en: "A gap beside your teeth", bn: "পাশে একটা দাঁত নেই" },
    ],
  },
  whitening: {
    en: {
      h: "Is this happening to you?", tap: "Tap the ones that match you.",
      none: "A quick check tells us if whitening will work for you.",
      some: (n) => `${n} of 4 match. Whitening could help.`,
      foot: "A quick check tells us if whitening will work for you.",
      cta: "Ask about a check-up", ctaSome: "Send these to reception",
    },
    bn: {
      h: "আপনার কি এমন হচ্ছে?", tap: "যেগুলো মেলে, চাপুন।",
      none: "একবার দেখলেই বোঝা যায়, Whitening আপনার জন্য কাজ করবে কিনা।",
      some: (n) => `৪টির মধ্যে ${n}টি মিলেছে। Whitening কাজে আসতে পারে।`,
      foot: "একবার দেখলেই বোঝা যায়, Whitening আপনার জন্য কাজ করবে কিনা।",
      cta: "চেক-আপের জন্য জানতে চাই", ctaSome: "লক্ষণগুলো রিসেপশনে পাঠান",
    },
    items: [
      { icon: Flame, anim: "symPulse", en: "Stains from tea or coffee", bn: "চা-কফিতে দাগ" },
      { icon: Droplet, anim: "symBlink", en: "Your teeth look yellow", bn: "দাঁত হলদে লাগে" },
      { icon: Frown, anim: "symTilt", en: "You avoid smiling in photos", bn: "ছবিতে হাসতে ইচ্ছা করে না" },
      { icon: CircleDot, anim: "symPulse", en: "A wedding or big event is coming", bn: "সামনে বিয়ে বা অনুষ্ঠান" },
    ],
  },
  "veneers-esthetic": {
    en: {
      h: "Is this happening to you?", tap: "Tap the ones that match you.",
      none: "A quick check tells us what would suit your smile.",
      some: (n) => `${n} of 4 match. This can usually be improved.`,
      foot: "A quick check tells us what would suit your smile.",
      cta: "Ask about a check-up", ctaSome: "Send these to reception",
    },
    bn: {
      h: "আপনার কি এমন হচ্ছে?", tap: "যেগুলো মেলে, চাপুন।",
      none: "একবার দেখলেই বোঝা যায়, আপনার হাসিতে কী মানাবে।",
      some: (n) => `৪টির মধ্যে ${n}টি মিলেছে। এটা সাধারণত ঠিক করা যায়।`,
      foot: "একবার দেখলেই বোঝা যায়, আপনার হাসিতে কী মানাবে।",
      cta: "চেক-আপের জন্য জানতে চাই", ctaSome: "লক্ষণগুলো রিসেপশনে পাঠান",
    },
    items: [
      { icon: CircleDashed, anim: "symPulse", en: "A gap between the front teeth", bn: "সামনের দাঁতে ফাঁক" },
      { icon: Droplet, anim: "symBlink", en: "You don't like the colour", bn: "দাঁতের রং ভালো লাগে না" },
      { icon: Hammer, anim: "symTilt", en: "A tooth is chipped or worn", bn: "দাঁত ভাঙা বা ক্ষয়ে গেছে" },
      { icon: Frown, anim: "symPulse", en: "You cover your mouth when you smile", bn: "হাসতে গেলে মুখ ঢাকি" },
    ],
  },
  children: {
    en: {
      h: "Is this happening to your child?", tap: "Tap the ones that match your child.",
      none: "Caught early, a baby tooth usually needs only a small filling.",
      some: (n) => `${n} of 4 match. A gentle check-up is a good idea.`,
      foot: "Caught early, a baby tooth usually needs only a small filling.",
      cta: "Ask about a check-up", ctaSome: "Send these to reception",
    },
    bn: {
      h: "বাচ্চার কি এমন হচ্ছে?", tap: "যেগুলো মেলে, চাপুন।",
      none: "আগে ধরা পড়লে দুধ দাঁতে সাধারণত ছোট একটা ফিলিংই যথেষ্ট।",
      some: (n) => `৪টির মধ্যে ${n}টি মিলেছে। একবার দেখিয়ে নিন।`,
      foot: "আগে ধরা পড়লে দুধ দাঁতে সাধারণত ছোট একটা ফিলিংই যথেষ্ট।",
      cta: "চেক-আপের জন্য জানতে চাই", ctaSome: "লক্ষণগুলো রিসেপশনে পাঠান",
    },
    items: [
      { icon: CircleDot, anim: "symPulse", en: "Black or brown spots on the baby teeth", bn: "দুধ দাঁতে কালো বা বাদামি দাগ" },
      { icon: Snowflake, anim: "symSpin", en: "Cries or refuses food with sweets or cold drinks", bn: "মিষ্টি বা ঠান্ডা খেলে কাঁদে, খেতে চায় না" },
      { icon: Droplet, anim: "symBlink", en: "A swelling or small pimple on the gum", bn: "মাড়িতে ফোলা বা ছোট ফুসকুড়ি" },
      { icon: Move, anim: "symTilt", en: "A baby tooth lost early, or a new tooth coming in behind", bn: "দুধ দাঁত আগেই পড়েছে, বা নতুন দাঁত পেছনে উঠছে" },
    ],
  },
  "oral-surgery": {
    en: {
      h: "Is this happening to you?", tap: "Tap the ones that match you.",
      none: "An X-ray shows whether the tooth can stay or should go.",
      some: (n) => `${n} of 4 match. That tooth should be checked.`,
      foot: "An X-ray shows whether the tooth can stay or should go.",
      cta: "Ask about a check-up", ctaSome: "Send these to reception",
    },
    bn: {
      h: "আপনার কি এমন হচ্ছে?", tap: "যেগুলো মেলে, চাপুন।",
      none: "এক্স-রে দেখলেই বোঝা যায়, দাঁত থাকবে না তুলতে হবে।",
      some: (n) => `৪টির মধ্যে ${n}টি মিলেছে। দাঁতটা দেখিয়ে নেওয়া দরকার।`,
      foot: "এক্স-রে দেখলেই বোঝা যায়, দাঁত থাকবে না তুলতে হবে।",
      cta: "চেক-আপের জন্য জানতে চাই", ctaSome: "লক্ষণগুলো রিসেপশনে পাঠান",
    },
    items: [
      { icon: Zap, anim: "symPulse", en: "Pain at the back of the jaw, again and again", bn: "চোয়ালের পেছনে বারবার ব্যথা" },
      { icon: Flame, anim: "symPulse", en: "Swollen gum around a back tooth", bn: "পেছনের দাঁতের চারপাশে মাড়ি ফোলা" },
      { icon: Move, anim: "symTilt", en: "Hard to open your mouth fully", bn: "মুখ পুরো খুলতে কষ্ট" },
      { icon: Hammer, anim: "symTilt", en: "A broken tooth that cannot be repaired", bn: "দাঁত ভেঙে গেছে, ঠিক করা যাচ্ছে না" },
    ],
  },
  "gum-care": {
    en: {
      h: "Is this happening to you?", tap: "Tap the ones that match you.",
      none: "A quick check shows what your gums need.",
      some: (n) => `${n} of 4 match. Your gums should be checked.`,
      foot: "A quick check shows what your gums need.",
      cta: "Ask about a check-up", ctaSome: "Send these to reception",
    },
    bn: {
      h: "আপনার কি এমন হচ্ছে?", tap: "যেগুলো মেলে, চাপুন।",
      none: "একবার দেখলেই বোঝা যায়, মাড়ির কী দরকার।",
      some: (n) => `৪টির মধ্যে ${n}টি মিলেছে। মাড়িটা দেখিয়ে নেওয়া দরকার।`,
      foot: "একবার দেখলেই বোঝা যায়, মাড়ির কী দরকার।",
      cta: "চেক-আপের জন্য জানতে চাই", ctaSome: "লক্ষণগুলো রিসেপশনে পাঠান",
    },
    items: [
      { icon: Droplet, anim: "symTilt", en: "Gums bleed when you brush", bn: "ব্রাশ করলে রক্ত পড়ে" },
      { icon: Flame, anim: "symPulse", en: "Gums look red and swollen", bn: "মাড়ি লাল, ফোলা" },
      { icon: Wind, anim: "symBlink", en: "Bad breath, yellow-black tartar", bn: "মুখে গন্ধ, দাঁতের গোড়ায় হলদে-কালো পাথর" },
      { icon: Move, anim: "symTilt", en: "Teeth look longer or feel loose", bn: "দাঁত লম্বা লাগে বা নড়ে" },
    ],
  },
  dentures: {
    en: {
      h: "Is this happening to you?", tap: "Tap the ones that match you.",
      none: "A quick check tells us which option suits you.",
      some: (n) => `${n} of 4 match. The right denture could help.`,
      foot: "A quick check tells us which option suits you.",
      cta: "Ask about a check-up", ctaSome: "Send these to reception",
    },
    bn: {
      h: "আপনার কি এমন হচ্ছে?", tap: "যেগুলো মেলে, চাপুন।",
      none: "একবার দেখলেই বোঝা যায়, আপনার জন্য কোনটা ঠিক।",
      some: (n) => `৪টির মধ্যে ${n}টি মিলেছে। ঠিক ডেনচারে এটা সারতে পারে।`,
      foot: "একবার দেখলেই বোঝা যায়, আপনার জন্য কোনটা ঠিক।",
      cta: "চেক-আপের জন্য জানতে চাই", ctaSome: "লক্ষণগুলো রিসেপশনে পাঠান",
    },
    items: [
      { icon: UtensilsCrossed, anim: "symTilt", en: "Missing teeth, chewing is hard", bn: "দাঁত নেই, চিবাতে পারি না" },
      { icon: Frown, anim: "symPulse", en: "Cheeks have sunken, you look older", bn: "গাল ভেঙে গেছে, বয়স বেশি লাগে" },
      { icon: Move, anim: "symTilt", en: "Old denture is loose or falls out", bn: "পুরনো ডেনচার ঢিলা, পড়ে যায়" },
      { icon: Zap, anim: "symBlink", en: "Denture rubs and hurts the gums", bn: "ডেনচার মাড়িতে লাগে, ব্যথা হয়" },
    ],
  },
  "dental-implants": {
    en: {
      h: "Is this happening to you?", tap: "Tap the ones that match you.",
      none: "Not everyone needs an implant. A quick check of your bone tells us.",
      some: (n) => `${n} of 4 match. An implant could give you a fixed tooth again.`,
      foot: "Not everyone needs an implant.",
      cta: "Ask about a check-up", ctaSome: "Send these to reception",
    },
    bn: {
      h: "আপনার কি এমন হচ্ছে?", tap: "যেগুলো মেলে, চাপুন।",
      none: "সবার ইমপ্লান্ট লাগে না। হাড় একবার দেখলেই বোঝা যায়।",
      some: (n) => `৪টির মধ্যে ${n}টি মিলেছে। ইমপ্লান্টে আবার স্থায়ী দাঁত পেতে পারেন।`,
      foot: "সবার ইমপ্লান্ট লাগে না।",
      cta: "চেক-আপের জন্য জানতে চাই", ctaSome: "লক্ষণগুলো রিসেপশনে পাঠান",
    },
    items: [
      { icon: CircleDashed, anim: "symPulse", en: "A gap where a tooth was pulled", bn: "দাঁত তোলার পর জায়গাটা ফাঁকা" },
      { icon: Move, anim: "symTilt", en: "Your denture moves or hurts", bn: "খুলে রাখা দাঁত নড়ে বা ব্যথা দেয়" },
      { icon: UtensilsCrossed, anim: "symTilt", en: "Chewing is hard on one side", bn: "এক পাশে চিবোতে কষ্ট হয়" },
      { icon: Frown, anim: "symBlink", en: "You hide your smile", bn: "হাসতে লজ্জা লাগে" },
    ],
  },
};

export default function ServiceSymptoms({ slug, lang, topic }: { slug: string; lang: Lang; topic?: string }) {
  const p = PAGES[slug];
  const [on, setOn] = useState<boolean[]>(() => (p ? p.items.map(() => false) : []));
  const [seen, setSeen] = useState(false);
  const [hint, setHint] = useState(0);
  const root = useRef<HTMLElement>(null);

  // Rise-in once the section is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Walking "tap me" highlight until the visitor ticks something.
  const count = on.filter(Boolean).length;
  useEffect(() => {
    if (!seen || count > 0 || !p) return;
    const id = setInterval(() => setHint((h) => (h + 1) % p.items.length), 1400);
    return () => clearInterval(id);
  }, [seen, count, p]);

  if (!p) return null;
  const t = p[lang];
  const picked = p.items.filter((_, k) => on[k]).map((it) => it[lang]);
  // Same destination as every other booking CTA on the site (lib/site.ts → bookingLink).
  const wa = bookingLink(lang, topic, picked);

  return (
    <section ref={root} className="bg-[var(--plum-700)] px-4 py-16 text-white md:px-8 md:py-24">
      <style>{`
        @keyframes symSpin{to{transform:rotate(360deg)}}
        @keyframes symPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
        @keyframes symTilt{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(10deg)}}
        @keyframes symBlink{0%,100%{opacity:1;transform:translateY(0)}50%{opacity:.45;transform:translateY(-2px)}}
        @media (prefers-reduced-motion: reduce){.sym-ic{animation:none!important}.sym-card{transition:none!important}}
      `}</style>
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl md:text-5xl">{t.h}</h2>
        <p className="mt-3 text-lg font-semibold text-[var(--green-500)]">{t.tap}</p>

        <ul className="mt-8 grid grid-cols-2 gap-3 md:mt-10 md:gap-4 lg:grid-cols-4">
          {p.items.map((it, k) => {
            const I = it.icon;
            const sel = on[k];
            const glow = !sel && count === 0 && seen && hint === k;
            return (
              <li key={it.en} className="sym-card" style={{ opacity: seen ? 1 : 0, transform: seen ? (glow ? "translateY(-6px)" : "none") : "translateY(40px)", transition: `opacity .6s ${k * 0.12}s, transform .5s ${seen && !glow ? 0 : k * 0.12}s` }}>
                <button type="button" aria-pressed={sel} onClick={() => setOn((a) => a.map((v, j) => (j === k ? !v : v)))}
                  className={`relative flex h-full w-full flex-col rounded-3xl p-4 text-left transition-colors duration-300 md:p-6 ${sel ? "bg-[var(--green-500)] text-white" : "bg-white text-[var(--ink)]"}`}
                  style={{ boxShadow: glow ? "0 0 0 4px var(--green-500), 0 14px 30px rgba(0,0,0,.25)" : sel ? "0 10px 24px rgba(0,0,0,.2)" : "0 6px 16px rgba(0,0,0,.12)", transition: "box-shadow .4s, background-color .3s" }}>
                  <span className={`grid h-12 w-12 place-items-center rounded-full ${sel ? "bg-white/20 text-white" : "bg-[var(--green-100)] text-[var(--green-700)]"}`}>
                    <I className="sym-ic h-6 w-6" strokeWidth={1.75} style={{ animation: `${it.anim} ${it.anim === "symSpin" ? "8s linear" : "2.4s ease-in-out"} infinite` }} />
                  </span>
                  <span className={`absolute right-4 top-4 grid h-7 w-7 place-items-center rounded-full border-2 ${sel ? "border-white bg-white text-[var(--green-700)]" : "border-[var(--ink)]/20"}`}>
                    {sel && <Check className="h-4 w-4" strokeWidth={3} />}
                  </span>
                  <span className="mt-4 text-base font-semibold leading-snug md:mt-5 md:text-lg">{it[lang]}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl text-lg text-white/85" aria-live="polite">{count ? t.some(lang === "bn" ? toBn(count) : String(count)) : t.none}</p>
          <a href={wa} {...BOOKING_ATTRS}
            className={`shrink-0 rounded-full bg-[var(--green-500)] text-center font-semibold text-white transition-all duration-300 hover:bg-[var(--green-700)] ${count ? "px-8 py-4 text-base shadow-[0_0_0_6px_rgba(147,176,60,.3)]" : "px-6 py-3.5 text-sm"}`}>
            {count ? t.ctaSome : t.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
