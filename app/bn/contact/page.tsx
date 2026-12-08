import type { Metadata } from "next";
import { ContactView } from "@/components/views/InnerViews";
import { getDbSiteSettings } from "@/lib/data/db";

export const metadata: Metadata = {
  title: "যোগাযোগ ও ঠিকানা",
  description: "ওয়ান স্মাইল ডেন্টাল লাউঞ্জ, সেক্টর ১১, উত্তরা। কল বা হোয়াটসঅ্যাপ করুন।",
  alternates: { canonical: "/contact", languages: { en: "/contact", bn: "/bn/contact" } },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const settings = await getDbSiteSettings();
  return <ContactView lang="bn" settings={settings} />;
}
