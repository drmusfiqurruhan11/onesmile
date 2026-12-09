import type { Metadata } from "next";
import HomeView from "@/components/views/HomeView";
import { getDbDoctors, getDbGallery, getDbReviews, getDbSiteSettings, getDbVideos } from "@/lib/data/db";

export const metadata: Metadata = { alternates: { canonical: "/", languages: { en: "/", bn: "/bn" } } };

export const dynamic = "force-dynamic";

export default async function Home() {
  const [reviews, settings, videos, doctors, gallery] = await Promise.all([
    getDbReviews(),
    getDbSiteSettings(),
    getDbVideos(),
    getDbDoctors(),
    getDbGallery(),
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
    />
  );
}
