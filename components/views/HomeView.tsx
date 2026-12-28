import Hero from "@/components/Hero";
import Doctors from "@/components/Doctors";
import Lounge from "@/components/Lounge";
import MicroscopeZoom from "@/components/MicroscopeZoom";
import Services from "@/components/Services";
import Diastema from "@/components/Diastema";
import Implant from "@/components/Implant";
import { Reviews, WhyUs, Faq, Contact } from "@/components/Extras";
import ReelsSection from "@/components/Reels";
import SmoothScroll from "@/components/SmoothScroll";
import FreebiePopup, { type PopupSettings } from "@/components/FreebiePopup";

/* Section colour map (1 = green, 2 = purple, 0 = white/cream):
   Hero 1 · Doctors 0 · Lounge 0 · Microscope 2 · Services 0 · Reviews 0 ·
   Diastema 1 · WhyUs 0 · Implant 1 · FAQ 0 · Contact 0 · Footer 1 */
import type { Lang } from "@/lib/i18n";

export default function HomeView({
  lang = "en",
  reviews,
  rating,
  videos,
  doctors,
  loungeItems,
  freebieSettings,
  freebieUnlocked = false,
}: {
  lang?: Lang;
  reviews?: any[];
  rating?: { score: number; count: number };
  videos?: any[];
  doctors?: any[];
  loungeItems?: any[];
  freebieSettings?: PopupSettings;
  freebieUnlocked?: boolean;
}) {
  return (
    <SmoothScroll>
      <main>
        <Hero />
        {/* everything after the hero slides up over it */}
        <div className="relative z-10 rounded-t-[2rem] bg-[var(--cream)] md:rounded-t-[3rem] [&>section:first-child]:rounded-t-[2rem] md:[&>section:first-child]:rounded-t-[3rem]">
        <Doctors doctors={doctors} />
        <Lounge items={loungeItems} />
        <MicroscopeZoom />
        <Services />
        <Reviews lang={lang} reviews={reviews} score={rating?.score} count={rating?.count} />
        <Diastema />
        <WhyUs lang={lang} />
        <Implant />
        <ReelsSection lang={lang} videos={videos} />
        <Faq lang={lang} />
        <Contact lang={lang} />
        </div>
      </main>
      <FreebiePopup lang={lang} settings={freebieSettings} alreadyUnlocked={freebieUnlocked} />
    </SmoothScroll>
  );
}
