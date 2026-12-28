import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import GuideLeadForm from "@/components/guides/GuideLeadForm";
import { getDbFreebieGuides, getDbFreebieSettings } from "@/lib/data/db";
import { GUIDES_COOKIE_NAME, verifyGuideAccessToken } from "@/lib/security";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free Dental Care PDF Guides",
  description:
    "Download doctor-prepared post-treatment checklists and dental care PDF guides from One Smile Dental Lounge, Uttara.",
  alternates: { canonical: "/free-guides", languages: { en: "/free-guides", bn: "/bn/free-guides" } },
};

export default async function FreeGuidesPage() {
  const cookieStore = await cookies();
  const guideSession = await verifyGuideAccessToken(cookieStore.get(GUIDES_COOKIE_NAME)?.value);

  if (guideSession) {
    redirect("/free-guides/library");
  }

  const [settings, guides] = await Promise.all([
    getDbFreebieSettings(),
    getDbFreebieGuides(false),
  ]);

  return (
    <GuideLeadForm
      lang="en"
      title={settings.form_title_en}
      subtitle={settings.form_subtitle_en}
      guideCount={guides.length}
    />
  );
}
