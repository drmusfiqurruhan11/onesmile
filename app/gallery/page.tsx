import type { Metadata } from "next";
import { GalleryView } from "@/components/views/InnerViews";
import { getDbGallery, getDbVideos } from "@/lib/data/db";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos of the lounge and videos from One Smile Dental Lounge, Uttara.",
  alternates: { canonical: "/gallery", languages: { en: "/gallery", bn: "/bn/gallery" } },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const [photos, videos] = await Promise.all([
    getDbGallery(),
    getDbVideos(),
  ]);

  return <GalleryView lang="en" photos={photos} videos={videos} />;
}
