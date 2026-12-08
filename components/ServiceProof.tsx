import { REVIEWS } from "@/lib/reviews";
import { REELS } from "@/lib/reels";
import { ReviewCard } from "@/components/Extras";
import { ReelCard } from "@/components/Reels";
import type { Lang } from "@/lib/i18n";

/* Real proof for a service page, placed just above the booking band:
   1) Google reviews that mention this treatment (verbatim, own link) — only if any exist,
   2) Facebook reels on this topic (matched by their real caption in REEL_TOPICS) — only if any exist.
   Never invent or reword reviews. */
export type Proof = { reviews?: string[]; reels?: string[] };

const T = {
  en: { rev: "What patients say", vid: "Watch: from Dr. Ruhan", vidSub: "Short videos from our Facebook page on this topic." },
  bn: { rev: "রোগীরা যা বলেন", vid: "ভিডিও: ডা. রুহানের কাছ থেকে", vidSub: "এই বিষয়ে আমাদের Facebook পেজের ছোট ভিডিও।" },
};

export default function ServiceProof({ proof, lang }: { proof?: Proof; lang: Lang }) {
  if (!proof) return null;
  const reviews = (proof.reviews ?? []).map((n) => REVIEWS.find((r) => r.name === n)).filter(Boolean) as (typeof REVIEWS)[number][];
  const reels = (proof.reels ?? []).map((id) => REELS.find((r) => r.id === id)).filter(Boolean) as (typeof REELS)[number][];
  if (!reviews.length && !reels.length) return null;
  const t = T[lang];
  return (
    <section className="bg-white px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-7xl space-y-16">
        {reviews.length > 0 && (
          <div>
            <h2 className="font-display text-4xl text-[var(--ink)] md:text-5xl">{t.rev}</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {reviews.map((r) => <ReviewCard key={r.name} name={r.name} text={r.text} link={r.link} lang={lang} />)}
            </div>
          </div>
        )}
        {reels.length > 0 && (
          <div className={reels.length === 1 ? "grid items-center gap-8 md:grid-cols-2" : ""}>
            <div>
              <h2 className="font-display text-4xl text-[var(--ink)] md:text-5xl">{t.vid}</h2>
              <p className="mt-3 text-[var(--ink-60)]">{t.vidSub}</p>
            </div>
            <div className={`flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] ${reels.length === 1 ? "md:justify-center" : "mt-8"}`}>
              {reels.map((r) => <ReelCard key={r.id} r={r} lang={lang} />)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
