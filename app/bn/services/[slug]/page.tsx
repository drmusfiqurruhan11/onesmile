import type { Metadata } from "next";
import { SERVICES, localService } from "@/lib/site";
import { ServiceView } from "@/components/views/InnerViews";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const raw = SERVICES.find((x) => x.slug === slug);
  if (!raw) return {};
  const s = localService(raw, "bn");
  return {
    title: `${s.name}, উত্তরা`,
    description: s.intro,
    alternates: { canonical: `/bn/services/${slug}`, languages: { en: `/services/${slug}`, bn: `/bn/services/${slug}` } },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ServiceView slug={slug} lang="bn" />;
}
