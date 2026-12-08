import Link from "next/link";
import { Eye, Play } from "lucide-react";
import { REELS } from "@/lib/reels";
import { FACEBOOK } from "@/lib/site";
import { lp, type Lang } from "@/lib/i18n";
import { toBn, tr } from "@/lib/copy";
import AutoScroller from "./AutoScroller";

export interface UniversalVideoItem {
  id: string;
  views?: string;
  url?: string;
  embed: string;
  platform?: "facebook_reel" | "youtube";
  caption_en?: string;
  caption_bn?: string;
}

/* Facebook reel & YouTube video embeds (lazy-loaded). 9:16 cards, swipe row on phones. */
export function ReelCard({ r, lang = "en" }: { r: UniversalVideoItem; lang?: Lang }) {
  const t = tr(lang).reels;
  const embedUrl = r?.embed || (r as any)?.embed_url || "";
  const isYouTube = r?.platform === "youtube" || (Boolean(embedUrl) && embedUrl.includes("youtube"));
  const caption = lang === "bn" ? (r?.caption_bn || r?.caption_en) : (r?.caption_en || r?.caption_bn);

  return (
    <figure className="w-[270px] shrink-0 snap-start flex flex-col">
      <div className="relative h-[480px] w-[270px] overflow-hidden rounded-3xl bg-black shadow-sm">
        <iframe
          src={embedUrl}
          title={caption || t.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          width={270}
          height={480}
          scrolling="no"
          className="absolute inset-0 h-full w-full border-0"
        />
        {isYouTube && (
          <div className="pointer-events-none absolute top-2 right-2 rounded-full bg-red-600/90 px-2 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
            YouTube
          </div>
        )}
      </div>

      <figcaption className="mt-2.5 flex items-center justify-between text-xs text-[var(--ink-60)]">
        <span className="flex items-center gap-1.5">
          <Eye className="h-3.5 w-3.5 text-[var(--green-700)]" />
          {r?.views ? t.views(lang === "bn" ? toBn(r.views) : r.views) : "Popular"}
        </span>
        {caption && (
          <span className="max-w-[170px] truncate text-[11px] text-[var(--ink)] font-medium" title={caption}>
            {caption}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

/* Home section: the most-watched reels & videos. */
export default function ReelsSection({
  lang = "en",
  videos,
}: {
  lang?: Lang;
  videos?: UniversalVideoItem[];
}) {
  const t = tr(lang).reels;
  const list = videos && videos.length > 0
    ? videos.map((v) => ({
        ...v,
        id: v.id || (v as any).video_id,
        embed: v.embed || (v as any).embed_url || "",
      }))
    : REELS;

  return (
    <section className="bg-[var(--cream)] py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
        <h2 className="font-display mt-3 text-4xl text-[var(--plum-700)] md:text-5xl">{t.h}</h2>
        <p className="mt-3 max-w-xl text-[var(--ink-60)]">{t.sub}</p>
      </div>

      <AutoScroller
        className="mt-10"
        interval={4000}
        labels={lang === "bn" ? ["আগের", "পরের"] : ["Previous", "Next"]}
        rowClassName="gap-4 px-4 pb-2 md:px-[max(2rem,calc((100vw-80rem)/2+2rem))]"
      >
        {list.slice(0, 10).map((r) => (
          <ReelCard key={r.id} r={r} lang={lang} />
        ))}
      </AutoScroller>

      <div className="mx-auto mt-10 flex max-w-7xl flex-wrap gap-3 px-4 md:px-8">
        <Link
          href={lp(lang, "/gallery#videos")}
          className="rounded-full bg-[var(--green-500)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]"
        >
          {t.all(list.length)}
        </Link>
        <a
          href={FACEBOOK}
          target="_blank"
          rel="noopener"
          className="rounded-full border-2 border-[var(--green-500)] px-6 py-3 text-sm font-semibold text-[var(--green-700)]"
        >
          {t.follow}
        </a>
      </div>
    </section>
  );
}
