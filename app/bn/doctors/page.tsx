import type { Metadata } from "next";
import { DoctorsView } from "@/components/views/InnerViews";
import { getDbDoctors } from "@/lib/data/db";

export const metadata: Metadata = {
  title: "আমাদের ডাক্তারগণ",
  description: "ওয়ান স্মাইল ডেন্টাল লাউঞ্জ, উত্তরার বিশেষজ্ঞ ডাক্তারদের সাথে পরিচিত হোন।",
  alternates: { canonical: "/bn/doctors", languages: { en: "/doctors", bn: "/bn/doctors" } },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const doctors = await getDbDoctors();
  return <DoctorsView lang="bn" doctors={doctors} />;
}
