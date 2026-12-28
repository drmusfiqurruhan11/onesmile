import type { Metadata } from "next";
import { cookies } from "next/headers";
import HomeView from "@/components/views/HomeView";
import {
  getDbDoctors,
  getDbFreebieSettings,
  getDbGallery,
  getDbReviews,
  getDbSiteSettings,
  getDbVideos,
} from "@/lib/data/db";
import { GUIDES_COOKIE_NAME, verifyGuideAccessToken } from "@/lib/security";

export const metadata: Metadata = { alternates: { canonical: "/", languages: { en: "/", bn: "/bn" } } };

export const dynamic = "force-dynamic";

export default async function Home() {
  const cookieStore = await cookies();
  const [reviews, settings, videos, doctors, gallery, freebieSettings, guideSession] = await Promise.all([
    getDbReviews(),
    getDbSiteSettings(),
    getDbVideos(),
    getDbDoctors(),
    getDbGallery(),
    getDbFreebieSettings(),
    verifyGuideAccessToken(cookieStore.get(GUIDES_COOKIE_NAME)?.value),
  ]);

  const loungeItems = gallery.filter((g) => g.category === "lounge");

  return (
    <HomeView
      lang="en"
      reviews={reviews}
      rating={{ score: settings.rating_score, count: settings.rating_count }}
      videos={videos}
      doctors={doctors}
      loungeItems={loungeItems}
      freebieSettings={freebieSettings}
      freebieUnlocked={Boolean(guideSession)}
    />
  );
}
