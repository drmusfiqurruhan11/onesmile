import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import GuideLibraryClient from "@/components/guides/GuideLibraryClient";
import { getDbFreebieGuides, getDbFreebieSettings } from "@/lib/data/db";
import { getLocalizedText } from "@/lib/guides-helpers";
import {
  GUIDES_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  verifyGuideAccessToken,
  verifySessionToken,
} from "@/lib/security";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ফ্রি PDF গাইড লাইব্রেরি",
  robots: { index: false, follow: false },
};

export default async function FreeGuidesLibraryBnPage() {
  const cookieStore = await cookies();
  const [guideSession, adminSession] = await Promise.all([
    verifyGuideAccessToken(cookieStore.get(GUIDES_COOKIE_NAME)?.value),
    verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value),
  ]);

  if (!guideSession && !adminSession) {
    redirect("/bn/free-guides");
  }

  const [settings, guides] = await Promise.all([
    getDbFreebieSettings(),
    getDbFreebieGuides(false),
  ]);

  const publicGuides = guides.map(({ storage_path: _sp, ...rest }) => ({
    ...rest,
    storage_path: "",
  }));

  return (
    <GuideLibraryClient
      lang="bn"
      title={getLocalizedText("bn", settings.library_title_en, settings.library_title_bn)}
      subtitle={getLocalizedText("bn", settings.library_subtitle_en, settings.library_subtitle_bn)}
      visitorName={guideSession?.name || (adminSession ? "Admin" : "")}
      guides={publicGuides}
    />
  );
}
