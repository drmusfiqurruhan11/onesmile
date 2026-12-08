"use client";
import { usePathname } from "next/navigation";
import type { Lang } from "./i18n";
export const useLang = (): Lang => (usePathname()?.startsWith("/bn") ? "bn" : "en");
