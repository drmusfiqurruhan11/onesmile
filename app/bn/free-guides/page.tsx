import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import GuideLeadForm from "@/components/guides/GuideLeadForm";
import { getDbFreebieGuides, getDbFreebieSettings } from "@/lib/data/db";
import { getLocalizedText } from "@/lib/guides-helpers";
import { GUIDES_COOKIE_NAME, verifyGuideAccessToken } from "@/lib/security";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ফ্রি ডেন্টাল কেয়ার PDF গাইড",
  description:
    "ওয়ান স্মাইল ডেন্টাল লাউঞ্জের ডাক্তারদের তৈরি চিকিৎসা পরবর্তী ফ্রি PDF চেকলিস্ট ও ডেন্টাল কেয়ার গাইড ডাউনলোড করুন।",
  alternates: { canonical: "/bn/free-guides", languages: { en: "/free-guides", bn: "/bn/free-guides" } },
};

export default async function FreeGuidesBnPage() {
  const cookieStore = await cookies();
  const guideSession = await verifyGuideAccessToken(cookieStore.get(GUIDES_COOKIE_NAME)?.value);

  if (guideSession) {
    redirect("/bn/free-guides/library");
  }

  const [settings, guides] = await Promise.all([
    getDbFreebieSettings(),
    getDbFreebieGuides(false),
  ]);

  return (
    <GuideLeadForm
      lang="bn"
      title={getLocalizedText("bn", settings.form_title_en, settings.form_title_bn)}
      subtitle={getLocalizedText("bn", settings.form_subtitle_en, settings.form_subtitle_bn)}
      guideCount={guides.length}
    />
  );
}
