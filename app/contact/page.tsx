import type { Metadata } from "next";
import { ContactView } from "@/components/views/InnerViews";
import { getDbSiteSettings } from "@/lib/data/db";

export const metadata: Metadata = {
  title: "Contact & Directions",
  description: "Book at One Smile Dental Lounge, Sector 11, Uttara. Call or WhatsApp.",
  alternates: { canonical: "/contact", languages: { en: "/contact", bn: "/bn/contact" } },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const settings = await getDbSiteSettings();
  return <ContactView lang="en" settings={settings} />;
}
