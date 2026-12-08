import type { Metadata } from "next";
import { ReviewsView } from "@/components/views/InnerViews";
import { getDbReviews, getDbSiteSettings } from "@/lib/data/db";

export const metadata: Metadata = {
  title: "Patient Reviews",
  description: "What real patients say about One Smile Dental Lounge, Uttara.",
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
      lang="en"
      reviews={reviews}
      rating={{ score: settings.rating_score, count: settings.rating_count }}
    />
  );
}
