"use client";
import { type Lang } from "@/lib/i18n";
import { bookingLink, BOOKING_ATTRS } from "@/lib/site";
import ScrollCompare, { type CompareCopy, type CompareItem } from "./ScrollCompare";

/* "Which looks like yours?" Three gum conditions on the approved scroll pattern (arrow, then wipe).
   The periodontitis "after" deliberately keeps the recession: treated gums calm down but do not grow back.
   x/y for calculus and gingivitis come from compare_before_after.py. The photos are AI illustrations, and the page says so. */

type Key = "calculus" | "gingivitis" | "periodontitis";
const SPOT: Record<Key, { x: number; y: number; lx: number; ly: number }> = {
  calculus: { x: 47.4, y: 56, lx: 20, ly: 14 },
  gingivitis: { x: 31, y: 34.4, lx: 16, ly: 14 },
  periodontitis: { x: 45, y: 77, lx: 20, ly: 14 },
};

const T: Record<Lang, CompareCopy & { ask: string; topic: string; foot: string; items: Record<Key, { tab: string; name: string; line: string; pin: string; done: string }> }> = {
  en: {
    eyebrow: "WHICH LOOKS LIKE YOURS?", h: "Three stages of gum trouble.", sub: "Scroll to see what treatment changes, and what it does not.", subM: "Swipe to pick one, then drag the handle.",
    before: "Before", after: "After", drag: "Drag to compare before and after", prev: "Previous", next: "Next",
    note: "Illustration, not a real patient. Results vary.", ask: "Ask about this", topic: "Gum Care",
    foot: "Only a check-up can tell which stage you are at.",
    items: {
      calculus: { tab: "Tartar", name: "Tartar build-up", line: "Hard deposit at the neck of the teeth. Brushing cannot remove it. Scaling can.", pin: "The tartar", done: "Clean" },
      gingivitis: { tab: "Gingivitis", name: "Gingivitis", line: "Red, puffy gums that bleed easily. Caught at this stage, the gums can fully recover.", pin: "Red, swollen gum", done: "Healthy gum" },
      periodontitis: { tab: "Periodontitis", name: "Periodontitis", line: "The gum has pulled back and teeth look longer. Treatment calms the disease and protects what is left, but lost gum does not grow back. Come early.", pin: "Gum has receded", done: "Inflammation controlled" },
    },
  },
  bn: {
    eyebrow: "কোনটা আপনার সাথে মেলে?", h: "মাড়ির সমস্যার তিন ধাপ।", sub: "স্ক্রল করে দেখুন, চিকিৎসায় কী বদলায়, আর কী বদলায় না।", subM: "সোয়াইপ করে একটা বেছে নিন, তারপর handle টানুন।",
    before: "আগে", after: "পরে", drag: "টেনে আগে ও পরে মিলিয়ে দেখুন", prev: "আগের", next: "পরের",
    note: "এটা বোঝানোর জন্য বানানো ছবি, আসল রোগীর না। ফল একেকজনের একেকরকম।", ask: "এটা নিয়ে জানতে চাই", topic: "মাড়ির যত্ন",
    foot: "আপনি কোন ধাপে আছেন, চেক-আপেই বোঝা যায়।",
    items: {
      calculus: { tab: "পাথর", name: "দাঁতে পাথর জমা", line: "দাঁতের গোড়ায় শক্ত পাথর। ব্রাশে ওঠে না, Scaling-এ ওঠে।", pin: "এই পাথর", done: "পরিষ্কার" },
      gingivitis: { tab: "Gingivitis", name: "Gingivitis", line: "মাড়ি লাল, ফোলা, সহজেই রক্ত পড়ে। এই ধাপে ধরলে মাড়ি পুরো সেরে উঠতে পারে।", pin: "লাল, ফোলা মাড়ি", done: "সুস্থ মাড়ি" },
      periodontitis: { tab: "Periodontitis", name: "Periodontitis", line: "মাড়ি নেমে গেছে, দাঁত লম্বা লাগে। চিকিৎসায় রোগ থামে, যেটুকু আছে সেটা বাঁচে। কিন্তু নেমে যাওয়া মাড়ি আর ফেরে না। তাই দেরি করবেন না।", pin: "মাড়ি নেমে গেছে", done: "প্রদাহ নিয়ন্ত্রণে" },
    },
  },
};

export default function GumStates({ lang }: { lang: Lang }) {
  const t = T[lang];
  const items: CompareItem[] = (["calculus", "gingivitis", "periodontitis"] as Key[]).map((k) => {
    const it = t.items[k];
    return {
      ...SPOT[k], src: `/gum-care/${k}.jpg`, after: `/gum-care/${k}-after.jpg`, alt: it.name, pin: it.pin, done: it.done, tab: it.tab, name: it.name, d: it.line,
      cta: <a href={bookingLink(lang, t.topic, [it.name])} {...BOOKING_ATTRS} className="inline-block rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.ask}</a>,
    };
  });
  return <ScrollCompare lang={lang} items={items} t={t} foot={t.foot} />;
}
