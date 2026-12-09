import type { Metadata } from "next";
import { StoryView } from "@/components/views/InnerViews";
import { getDbDoctors } from "@/lib/data/db";

export const metadata: Metadata = {
  title: 'Our Story & Dr. Md. Musfiqur Ruhan',
  description: "The story behind One Smile Dental Lounge, Uttara's first microscope dental lounge since 2015, and the journey of lead dentist Dr. Md. Musfiqur Ruhan.",
  alternates: { canonical: "/our-story", languages: { en: "/our-story", bn: "/bn/our-story" } },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const doctors = await getDbDoctors();
  const leadDoctor = doctors.find((d) => d.is_lead) || doctors[0];
  return <StoryView lang="en" doctor={leadDoctor} />;
}
