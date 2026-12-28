import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import GuideLibraryClient from "@/components/guides/GuideLibraryClient";
import { getDbFreebieGuides, getDbFreebieSettings } from "@/lib/data/db";
import {
  GUIDES_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  verifyGuideAccessToken,
  verifySessionToken,
} from "@/lib/security";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free PDF Guides Library",
  robots: { index: false, follow: false },
};

export default async function FreeGuidesLibraryPage() {
  const cookieStore = await cookies();
  const [guideSession, adminSession] = await Promise.all([
    verifyGuideAccessToken(cookieStore.get(GUIDES_COOKIE_NAME)?.value),
    verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value),
  ]);

  if (!guideSession && !adminSession) {
    redirect("/free-guides");
  }

  const [settings, guides] = await Promise.all([
    getDbFreebieSettings(),
    getDbFreebieGuides(false),
  ]);

  // Strip internal storage path before passing to client component
  const publicGuides = guides.map(({ storage_path: _sp, ...rest }) => ({
    ...rest,
    storage_path: "",
  }));

  return (
    <GuideLibraryClient
      lang="en"
      title={settings.library_title_en}
      subtitle={settings.library_subtitle_en}
      visitorName={guideSession?.name || (adminSession ? "Admin" : "")}
      guides={publicGuides}
    />
  );
}
