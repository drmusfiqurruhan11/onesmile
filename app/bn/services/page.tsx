import type { Metadata } from "next";
import { ServicesView } from "@/components/views/InnerViews";
import { getDbServices } from "@/lib/data/db";

export const metadata: Metadata = {
  title: "ডেন্টাল চিকিৎসা সমূহ",
  description: "ওয়ান স্মাইল ডেন্টাল লাউঞ্জ, উত্তরার সমস্ত চিকিৎসা সেবা।",
  alternates: { canonical: "/services", languages: { en: "/services", bn: "/bn/services" } },
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const services = await getDbServices();
  return <ServicesView lang="bn" services={services} />;
}
