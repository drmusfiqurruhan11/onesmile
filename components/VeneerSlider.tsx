"use client";
import Link from "next/link";
import { lp, type Lang } from "@/lib/i18n";
import { bookingLink, BOOKING_ATTRS } from "@/lib/site";
import ScrollCompare, { type CompareCopy, type CompareItem } from "./ScrollCompare";

/* "What bothers you?" Three problems on the approved scroll pattern (arrow, then wipe).
   x/y come from tools/compare_before_after.py. The photos are AI illustrations, and the page says so. */

type Key = "gap" | "colour" | "chip";
const SPOT: Record<Key, { x: number; y: number; lx: number; ly: number }> = {
  gap: { x: 49.8, y: 54.6, lx: 20, ly: 14 },
  colour: { x: 52.5, y: 52.6, lx: 20, ly: 14 },
  chip: { x: 61.6, y: 59.8, lx: 24, ly: 14 },
};

const T: Record<Lang, CompareCopy & {
  ask: string; topic: string; whiten: string; whitenLink: string;
  items: Record<Key, { tab: string; name: string; line: string; pin: string; done: string }>;
}> = {
  en: {
    eyebrow: "SEE THE DIFFERENCE", h: "What bothers you about your smile?", sub: "Scroll to see each one corrected.", subM: "Swipe to pick one, then drag the handle.",
    before: "Before", after: "After", drag: "Drag to compare before and after", prev: "Previous", next: "Next",
    note: "Illustration, not a real patient. Results vary.", ask: "Ask about this", topic: "Veneers",
    items: {
      gap: { tab: "A gap", name: "Midline Diastema Correction", line: "The gap between the front teeth is closed with veneers or composite.", pin: "The gap", done: "Gap closed" },
      colour: { tab: "The colour", name: "E.max or Composite Veneer", line: "A thin layer on the front of the tooth gives it a new, even shade.", pin: "The colour", done: "Even shade" },
      chip: { tab: "A chip", name: "Composite Veneer or Esthetic Restoration", line: "The broken part is rebuilt in a tooth colour that matches the rest.", pin: "The chip", done: "Rebuilt" },
    },
    whiten: "Only want whiter teeth?", whitenLink: "Teeth Whitening may be enough",
  },
  bn: {
    eyebrow: "পার্থক্যটা দেখুন", h: "হাসিতে কোনটা ভালো লাগে না?", sub: "স্ক্রল করে দেখুন, একে একে কীভাবে ঠিক হয়।", subM: "সোয়াইপ করে একটা বেছে নিন, তারপর handle টানুন।",
    before: "আগে", after: "পরে", drag: "টেনে আগে ও পরে মিলিয়ে দেখুন", prev: "আগের", next: "পরের",
    note: "এটা বোঝানোর জন্য বানানো ছবি, আসল রোগীর না। ফল একেকজনের একেকরকম।", ask: "এটা নিয়ে জানতে চাই", topic: "ভিনিয়ার",
    items: {
      gap: { tab: "ফাঁক", name: "Midline Diastema Correction", line: "সামনের দুই দাঁতের ফাঁক ভিনিয়ার বা কম্পোজিট দিয়ে বন্ধ করা হয়।", pin: "এই ফাঁক", done: "ফাঁক বন্ধ" },
      colour: { tab: "রং", name: "E.max বা Composite Veneer", line: "দাঁতের সামনে পাতলা একটা স্তর বসে, রং হয় সুন্দর আর সমান।", pin: "এই রং", done: "রং সমান" },
      chip: { tab: "ভাঙা", name: "Composite Veneer বা Esthetic Restoration", line: "ভাঙা অংশটা দাঁতের রঙেই আবার গড়ে দেওয়া হয়।", pin: "ভাঙা অংশ", done: "গড়ে দেওয়া হয়েছে" },
    },
    whiten: "শুধু দাঁত সাদা চান?", whitenLink: "Whitening-এই হয়ে যেতে পারে",
  },
};

export default function VeneerSlider({ lang }: { lang: Lang }) {
  const t = T[lang];
  const items: CompareItem[] = (["gap", "colour", "chip"] as Key[]).map((k) => {
    const it = t.items[k];
    return {
      ...SPOT[k], src: `/veneers/${k}.jpg`, after: `/veneers/${k}-after.jpg`, alt: it.tab, pin: it.pin, done: it.done, tab: it.tab, name: it.name, d: it.line,
      cta: <a href={bookingLink(lang, t.topic, [it.name])} {...BOOKING_ATTRS} className="inline-block rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.ask}</a>,
    };
  });
  return <ScrollCompare lang={lang} items={items} t={t} foot={<>{t.whiten}{" "}<Link href={lp(lang, "/services/whitening")} className="font-semibold text-[var(--green-700)] hover:underline">{t.whitenLink}</Link></>} />;
}
