"use client";
import Link from "next/link";
import { lp, type Lang } from "@/lib/i18n";
import { toBn } from "@/lib/copy";
import { bookingLink, BOOKING_ATTRS } from "@/lib/site";
import AutoScroller from "./AutoScroller";
import { DragBox, Photo, clamp, useStickyProgress, type PhotoCfg } from "./ScrollCompare";

/* One smile, four steps, on the approved scroll pattern: the arrow draws in on step 1, the wipe to
   the whiter shade runs during step 3 (Laser Whitening), and the flat shade bar follows it.
   Phone: draggable photo, then the steps as AutoScroller cards. AI illustrations, and the page says so. */

const SWATCHES = ["#dcc08a", "#e4cd9f", "#ecdbb6", "#f3e8cf", "#faf4e6"];

const T: Record<Lang, {
  eyebrow: string; h: string; sub: string; subM: string; now: string; after: string; drag: string; note: string; ask: string; topic: string;
  pin: string; done: string; prev: string; next: string; steps: [string, string][]; caps: string; capsLink: string;
}> = {
  en: {
    eyebrow: "SEE THE SHADE CHANGE", h: "Same smile. Brighter.", sub: "Scroll through the steps and watch only the colour change.", subM: "Drag the handle and watch only the colour change.",
    now: "Now", after: "After", drag: "Drag to change the tooth shade", note: "Illustration, not a real patient. Results vary.", ask: "Ask about whitening", topic: "Teeth Whitening",
    pin: "Yellow shade", done: "Brighter shade", prev: "Previous", next: "Next",
    steps: [
      ["Scaling", "Tartar and surface stains are cleaned off."],
      ["Polishing", "The teeth are polished smooth."],
      ["Laser Whitening", "In-clinic whitening, in one session."],
      ["Follow-up", "A top-up later keeps the shade."],
    ],
    caps: "Have caps or front fillings? They do not whiten.", capsLink: "See Veneers",
  },
  bn: {
    eyebrow: "রঙের পার্থক্য দেখুন", h: "একই হাসি। আরও উজ্জ্বল।", sub: "স্ক্রল করে ধাপগুলো দেখুন, বদলাচ্ছে শুধু রংটাই।", subM: "Handle টানুন, দেখুন শুধু রংটাই বদলাচ্ছে।",
    now: "এখন", after: "পরে", drag: "টেনে দাঁতের রং বদলে দেখুন", note: "এটা বোঝানোর জন্য বানানো ছবি, আসল রোগীর না। ফল একেকজনের একেকরকম।", ask: "Whitening নিয়ে জানতে চাই", topic: "দাঁত সাদা করা",
    pin: "হলদে ভাব", done: "উজ্জ্বল রং", prev: "আগের", next: "পরের",
    steps: [
      ["Scaling", "পাথর আর ওপরের দাগ পরিষ্কার করা হয়।"],
      ["Polishing", "দাঁত মসৃণ করে পলিশ করা হয়।"],
      ["Laser Whitening", "চেম্বারেই, এক সেশনে।"],
      ["Follow-up", "পরে একবার টপ-আপে রং ধরে থাকে।"],
    ],
    caps: "ক্যাপ বা সামনের ফিলিং আছে? ওগুলো সাদা হয় না।", capsLink: "Veneers দেখুন",
  },
};

function ShadeBar({ v, now, after }: { v: number; now: string; after: string }) {
  return (
    <div>
      <div className="relative">
        <div className="flex h-4 w-full overflow-hidden rounded-full border border-[var(--ink)]/15">
          {SWATCHES.map((c) => <span key={c} className="h-full flex-1" style={{ background: c }} />)}
        </div>
        <span aria-hidden className="absolute top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-[var(--green-500)] shadow-md" style={{ left: `clamp(14px, ${v * 100}%, calc(100% - 14px))`, transition: "left .18s ease-out" }} />
      </div>
      <div className="mt-2 flex justify-between text-sm font-semibold text-[var(--ink)]"><span>{now}</span><span>{after}</span></div>
    </div>
  );
}

export default function WhiteningShade({ lang }: { lang: Lang }) {
  const t = T[lang];
  const count = t.steps.length;
  const { sec, p, jump } = useStickyProgress(count);
  const i = Math.floor(p);
  const arrow = clamp((p - 0.08) / 0.3);
  const reveal = clamp((p - 2.12) / 0.62);
  const c: PhotoCfg = { src: "/whitening/smile.jpg", after: "/whitening/smile-after.jpg", alt: t.eyebrow, x: 45, y: 50, lx: 18, ly: 16, pin: t.pin, done: t.done };
  const tags: [string, string] = [t.now, t.after];
  const num = (k: number) => (lang === "bn" ? toBn(k) : String(k));
  const cta = <a href={bookingLink(lang, t.topic)} {...BOOKING_ATTRS} className="inline-block rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]">{t.ask}</a>;
  const caps = <>{t.caps}{" "}<Link href={lp(lang, "/services/veneers-esthetic")} className="font-semibold text-[var(--green-700)] hover:underline">{t.capsLink}</Link></>;
  const head = (sub: string) => (
    <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
      <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
      <h2 className="font-display mt-3 text-4xl text-[var(--ink)] md:text-5xl">{t.h}</h2>
      <p className="mt-3 max-w-2xl text-[var(--ink-60)]">{sub}</p>
    </div>
  );

  return (
    <>
      <section className="bg-[var(--cream)] py-16 md:hidden">
        {head(t.subM)}
        <div className="mt-8 px-4">
          <DragBox label={t.drag}>{(v) => <Photo c={c} tags={tags} reveal={v} arrow={1} line={false} />}</DragBox>
          <p className="mt-2 text-xs text-[var(--ink-60)]">{t.note}</p>
        </div>
        <AutoScroller className="mt-6" interval={5000} labels={[t.prev, t.next]} rowClassName="gap-3 px-4">
          {t.steps.map(([name, line], k) => (
            <article key={name} className="w-[86vw] shrink-0 snap-start rounded-2xl bg-white p-5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--green-100)] text-sm font-bold text-[var(--plum-700)]">{num(k + 1)}</span>
              <h3 className="font-display mt-3 text-2xl text-[var(--ink)]" lang="en">{name}</h3>
              <p className="mt-1 text-[var(--ink-60)]">{line}</p>
            </article>
          ))}
        </AutoScroller>
        <div className="mt-6 px-4">{cta}<p className="mt-4 text-sm text-[var(--ink-60)]">{caps}</p></div>
      </section>

      <section ref={sec} className="relative hidden bg-[var(--cream)] md:block" style={{ height: `${count * 170 + 40}vh` }}>
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pb-4 pt-20">
          {head(t.sub)}
          <div className="mx-auto mt-5 grid w-full max-w-7xl grid-cols-[minmax(0,4fr)_minmax(0,8fr)] items-center gap-10 px-8">
            <div>
              <ol className="space-y-2">
                {t.steps.map(([name, line], k) => (
                  <li key={name}>
                    <button type="button" onClick={() => jump(k, 0.5)} aria-current={k === i ? "step" : undefined} className="w-full rounded-2xl border px-4 py-3 text-left transition-colors duration-500" style={{ borderColor: k === i ? "var(--green-500)" : "rgba(43,36,51,.12)", background: k === i ? "var(--green-100)" : "white" }}>
                      <span className="flex items-center gap-3">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors duration-500" style={{ background: k === i ? "var(--green-500)" : "var(--green-100)", color: k === i ? "white" : "var(--plum-700)" }}>{num(k + 1)}</span>
                        <span className="font-semibold text-[var(--ink)]" lang="en">{name}</span>
                      </span>
                      <span className="block overflow-hidden pl-10 text-sm text-[var(--ink-60)] transition-all duration-500" style={{ maxHeight: k === i ? 44 : 0, opacity: k === i ? 1 : 0 }}>{line}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="mt-4">{cta}</div>
              <p className="mt-3 text-sm text-[var(--ink-60)]">{caps}</p>
            </div>
            <div style={{ maxWidth: "calc((100svh - 19rem) * 16 / 9)" }} className="ml-auto w-full">
              <Photo c={c} tags={tags} reveal={reveal} arrow={arrow} priority />
              <div className="mt-3"><ShadeBar v={reveal} now={t.now} after={t.after} /></div>
              <p className="mt-1 text-center text-xs text-[var(--ink-60)]">{t.note}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
