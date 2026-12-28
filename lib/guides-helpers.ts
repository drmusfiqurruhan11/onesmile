import type { Lang } from "./i18n";

export interface GuideCategoryMeta {
  value: string;
  label_en: string;
  label_bn: string;
}

export const GUIDE_CATEGORY_OPTIONS: GuideCategoryMeta[] = [
  { value: "general", label_en: "General Dental Care", label_bn: "সাধারণ দাঁতের যত্ন" },
  { value: "root-canal", label_en: "Root Canal", label_bn: "রুট ক্যানাল" },
  { value: "implant", label_en: "Dental Implant", label_bn: "ডেন্টাল ইমপ্লান্ট" },
  { value: "whitening", label_en: "Teeth Whitening", label_bn: "টিথ হোয়াইটেনিং" },
  { value: "braces-aligners", label_en: "Braces & Aligners", label_bn: "ব্রেসেস ও অ্যালাইনার" },
  { value: "cosmetic", label_en: "Cosmetic & Veneers", label_bn: "কসমেটিক ও ভিনিয়ার" },
  { value: "gum-care", label_en: "Gum Care", label_bn: "মাড়ির যত্ন" },
  { value: "kids-dental", label_en: "Kids Dental", label_bn: "শিশুদের দাঁতের যত্ন" },
  { value: "surgery-aftercare", label_en: "Surgery Aftercare", label_bn: "সার্জারি পরবর্তী যত্ন" },
];

export function getGuideCategoryLabel(value: string, lang: Lang = "en"): string {
  const match = GUIDE_CATEGORY_OPTIONS.find((c) => c.value === value);
  if (!match) return lang === "bn" ? "সাধারণ যত্ন" : "General Care";
  return lang === "bn" ? match.label_bn : match.label_en;
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "PDF";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getLocalizedText(lang: Lang, en?: string, bn?: string, fallback = ""): string {
  if (lang === "bn" && bn && bn.trim()) return bn.trim();
  if (en && en.trim()) return en.trim();
  return fallback;
}
