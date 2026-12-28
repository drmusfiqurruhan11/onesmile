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

export const metadata: Metadata = {
  title: "ওয়ান স্মাইল ডেন্টাল লাউঞ্জ | উত্তরার মাইক্রোস্কোপ ডেন্টিস্ট",
  description: "২০১৫ থেকে উত্তরার প্রথম মাইক্রোস্কোপ ডেন্টিস্ট্রি। মাইক্রোস্কোপিক রুট ক্যানাল, ডায়াস্টেমা কারেকশন ও ডেন্টাল ইমপ্লান্ট, সেক্টর ১১, উত্তরা।",
  alternates: { canonical: "/bn", languages: { en: "/", bn: "/bn" } },
};

export const dynamic = "force-dynamic";

export default async function HomeBn() {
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
      lang="bn"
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
