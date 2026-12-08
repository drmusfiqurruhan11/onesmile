import type { Metadata } from "next";
import { DoctorsView } from "@/components/views/InnerViews";
import { getDbDoctors } from "@/lib/data/db";

export const metadata: Metadata = {
  title: "Our Doctors",
  description: "Meet the dental specialists at One Smile Dental Lounge, Uttara.",
  alternates: { canonical: "/doctors", languages: { en: "/doctors", bn: "/bn/doctors" } },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const doctors = await getDbDoctors();
  return <DoctorsView lang="en" doctors={doctors} />;
}
