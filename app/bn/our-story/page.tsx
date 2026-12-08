import type { Metadata } from "next";
import { StoryView } from "@/components/views/InnerViews";

export const metadata: Metadata = {
  title: 'আমাদের গল্প ও ডা. মো. মুশফিকুর রুহান',
  description: 'ওয়ান স্মাইল ডেন্টাল লাউঞ্জের গল্প, ২০১৫ থেকে উত্তরার প্রথম মাইক্রোস্কোপ ডেন্টাল লাউঞ্জ, এবং ডা. রুহানের যাত্রা।',
  alternates: { canonical: "/bn/our-story", languages: { en: "/our-story", bn: "/bn/our-story" } },
};

export default function Page() {
  return <StoryView lang="bn" />;
}
