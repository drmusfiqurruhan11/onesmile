"use client";
import { type Lang } from "@/lib/i18n";
import { bookingLink, BOOKING_ATTRS } from "@/lib/site";
import ScrollCompare, { type CompareCopy, type CompareItem } from "./ScrollCompare";

/* After an extraction: "not this, this" on the approved scroll pattern (arrow, then wipe).
   Still lifes only, by design: no socket, no blood, no instruments.
   x/y come from compare_before_after.py. Timings are general advice; Dr. Ruhan to confirm. */

type Key = "hour" | "day" | "soft" | "call";
const KEYS: Key[] = ["hour", "day", "soft", "call"];
const SPOT: Record<Key, { x: number; y: number; lx: number; ly: number }> = {
  hour: { x: 68, y: 62, lx: 20, ly: 14 }, // measured centre (69.9, 50.6) includes the removed bottle; moved down onto the gauze
  day: { x: 79.6, y: 67.3, lx: 20, ly: 14 },
  soft: { x: 82, y: 62, lx: 20, ly: 14 },
  call: { x: 81.4, y: 66.5, lx: 20, ly: 14 },
};

const T: Record<Lang, CompareCopy & { ask: string; topic: string; foot: string; items: Record<Key, { tab: string; name: string; line: string; pin: string; done: string }> }> = {
  en: {
    eyebrow: "AFTER YOUR EXTRACTION", h: "The days after, made simple.", sub: "Scroll to see what to avoid, and what to do instead.", subM: "Swipe to pick one, then drag the handle.",
    before: "Not this", after: "This", drag: "Drag to compare what to avoid and what to do", prev: "Previous", next: "Next",
    note: "General advice. Always follow what your dentist tells you.", ask: "Ask about this", topic: "Tooth Extraction",
    foot: "You will get clear instructions from your dentist before you leave.",
    items: {
      hour: { tab: "First hour", name: "Protect the clot", line: "Bite on the gauze for as long as you are told. Do not rinse or spit. The clot that protects the area can come loose.", pin: "No rinsing", done: "Bite on the gauze" },
      day: { tab: "First 24 hours", name: "Keep suction away", line: "No straw and no smoking. Both can pull the clot out. Sip water and eat with a spoon.", pin: "No straw, no smoking", done: "Sip, use a spoon" },
      soft: { tab: "Next few days", name: "Eat gently", line: "Choose soft, cool food and chew on the other side. Keep hot tea and crunchy snacks for later.", pin: "Not hot or crunchy", done: "Soft and cool" },
      call: { tab: "When to call", name: "Know the warning signs", line: "Bleeding that will not stop, pain or swelling that keeps getting worse, or a fever. Do not wait it out.", pin: "Don't wait", done: "Call the clinic" },
    },
  },
  bn: {
    eyebrow: "দাঁত তোলার পরে", h: "তোলার পরের দিনগুলো, সহজ করে।", sub: "স্ক্রল করে দেখুন, কী করবেন না আর কী করবেন।", subM: "সোয়াইপ করে একটা বেছে নিন, তারপর handle টানুন।",
    before: "এটা না", after: "এটা", drag: "টেনে দেখুন কী করবেন না আর কী করবেন", prev: "আগের", next: "পরের",
    note: "এগুলো সাধারণ পরামর্শ। আপনার ডাক্তার যা বলবেন, সেটাই মানবেন।", ask: "এটা নিয়ে জানতে চাই", topic: "দাঁত তোলা",
    foot: "যাওয়ার আগে ডাক্তার আপনাকে সব বুঝিয়ে দেবেন।",
    items: {
      hour: { tab: "প্রথম ১ ঘণ্টা", name: "জমাটটা বাঁচান", line: "ডাক্তার যতক্ষণ বলবেন, গজ কামড়ে রাখুন। কুলি করবেন না, থুথু ফেলবেন না। ক্ষত ঢেকে রাখা রক্তের জমাট সরে যেতে পারে।", pin: "কুলি নয়", done: "গজ কামড়ে রাখুন" },
      day: { tab: "প্রথম ২৪ ঘণ্টা", name: "টান দেবেন না", line: "স্ট্র না, ধূমপান না। দুটোতেই জমাট সরে যেতে পারে। পানি আস্তে খান, চামচে খান।", pin: "স্ট্র ও ধূমপান নয়", done: "আস্তে, চামচে" },
      soft: { tab: "পরের কয়েক দিন", name: "আস্তে খান", line: "নরম, ঠান্ডা খাবার খান। অন্য পাশ দিয়ে চিবান। গরম চা আর মচমচে খাবার পরে।", pin: "গরম বা মচমচে নয়", done: "নরম আর ঠান্ডা" },
      call: { tab: "কখন ফোন করবেন", name: "এই লক্ষণগুলো দেখলে", line: "রক্ত না থামলে, ব্যথা বা ফোলা বাড়তে থাকলে, জ্বর এলে। অপেক্ষা করবেন না।", pin: "অপেক্ষা নয়", done: "ক্লিনিকে ফোন দিন" },
    },
  },
};

export default function AftercareSteps({ lang }: { lang: Lang }) {
  const t = T[lang];
  const items: CompareItem[] = KEYS.map((k) => {
    const it = t.items[k];
    return {
      ...SPOT[k], src: `/oral-surgery/${k}.jpg`, after: `/oral-surgery/${k}-after.jpg`, alt: it.name, pin: it.pin, done: it.done, tab: it.tab, name: it.name, d: it.line,
      cta: <a href={bookingLink(lang, t.topic, [it.name])} {...BOOKING_ATTRS} className="inline-block rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.ask}</a>,
    };
  });
  return <ScrollCompare lang={lang} items={items} t={t} foot={t.foot} />;
}
