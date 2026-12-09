import type { Metadata } from "next";
import { ContactView } from "@/components/views/InnerViews";
import { getDbDoctors, getDbSiteSettings } from "@/lib/data/db";

export const metadata: Metadata = {
  title: "Contact & Directions",
  description: "Book at One Smile Dental Lounge, Sector 11, Uttara. Call or WhatsApp.",
  alternates: { canonical: "/contact", languages: { en: "/contact", bn: "/bn/contact" } },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const [settings, doctors] = await Promise.all([getDbSiteSettings(), getDbDoctors()]);
  return <ContactView lang="en" settings={settings} doctors={doctors} />;
}
