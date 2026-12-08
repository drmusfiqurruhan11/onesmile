import type { Metadata } from "next";
import { GalleryView } from "@/components/views/InnerViews";
import { getDbGallery, getDbVideos } from "@/lib/data/db";

export const metadata: Metadata = {
  title: "গ্যালারি",
  description: "লাউঞ্জের ছবি এবং ওয়ান স্মাইল ডেন্টাল লাউঞ্জ, উত্তরার ভিডিও।",
  alternates: { canonical: "/bn/gallery", languages: { en: "/gallery", bn: "/bn/gallery" } },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const [photos, videos] = await Promise.all([
    getDbGallery(),
    getDbVideos(),
  ]);

  return <GalleryView lang="bn" photos={photos} videos={videos} />;
}
