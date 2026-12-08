import type { Metadata } from "next";
import { ReviewsView } from "@/components/views/InnerViews";
import { getDbReviews, getDbSiteSettings } from "@/lib/data/db";

export const metadata: Metadata = {
  title: "রোগীদের রিভিউ",
  description: "ওয়ান স্মাইল ডেন্টাল লাউঞ্জ সম্পর্কে আসল রোগীদের অভিজ্ঞতা ও রিভিউ।",
  alternates: { canonical: "/reviews", languages: { en: "/reviews", bn: "/bn/reviews" } },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const [reviews, settings] = await Promise.all([
    getDbReviews(),
    getDbSiteSettings(),
  ]);

  return (
    <ReviewsView
      lang="bn"
      reviews={reviews}
      rating={{ score: settings.rating_score, count: settings.rating_count }}
    />
  );
}
