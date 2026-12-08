import type { Metadata } from "next";
import HomeView from "@/components/views/HomeView";
import { getDbDoctors, getDbReviews, getDbSiteSettings, getDbVideos } from "@/lib/data/db";

export const metadata: Metadata = { alternates: { canonical: "/", languages: { en: "/", bn: "/bn" } } };

export const dynamic = "force-dynamic";

export default async function Home() {
  const [reviews, settings, videos, doctors] = await Promise.all([
    getDbReviews(),
    getDbSiteSettings(),
    getDbVideos(),
    getDbDoctors(),
  ]);

  return (
    <HomeView
      lang="en"
      reviews={reviews}
      rating={{ score: settings.rating_score, count: settings.rating_count }}
      videos={videos}
      doctors={doctors}
    />
  );
}
