import type { Metadata } from "next";
import { ServicesView } from "@/components/views/InnerViews";
import { getDbServices } from "@/lib/data/db";

export const metadata: Metadata = {
  title: "Dental Treatments in Uttara",
  description: "All treatments at One Smile Dental Lounge, Uttara: microscope root canal, implants, veneers, whitening, crowns, dentures, children's dentistry, gum care and extraction.",
  alternates: { canonical: "/services", languages: { en: "/services", bn: "/bn/services" } },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const services = await getDbServices();
  return <ServicesView lang="en" services={services} />;
}
