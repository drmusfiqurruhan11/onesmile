"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Gift,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { lp } from "@/lib/i18n";

export default function GuideLeadForm({
  lang = "en",
  title,
  subtitle,
  guideCount = 0,
}: {
  lang?: Lang;
  title: string;
  subtitle: string;
  guideCount?: number;
}) {
  const router = useRouter();
  const isBn = lang === "bn";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const copy = isBn
    ? {
        backHome: "হোম পেজে ফিরুন",
        badge: "ফ্রি পেশেন্ট রিসোর্স",
        nameLabel: "আপনার নাম",
        namePlaceholder: "যেমন: রাফিউল ইসলাম",
        phoneLabel: "মোবাইল নাম্বার",
        phonePlaceholder: "01XXXXXXXXX",
        genderLabel: "লিঙ্গ",
        optional: "(ঐচ্ছিক)",
        genderPlaceholder: "নির্বাচন করুন",
        male: "পুরুষ",
        female: "মহিলা",
        other: "অন্যান্য",
        preferNot: "বলতে চাই না",
        ageLabel: "বয়স",
        agePlaceholder: "যেমন: ২৮",
        emailLabel: "ইমেইল",
        emailPlaceholder: "name@example.com",
        submit: "ফ্রি PDF গাইড দেখুন ও ডাউনলোড করুন",
        submitting: "আনলক করা হচ্ছে...",
        privacy: "আপনার তথ্য সম্পূর্ণ নিরাপদ থাকবে এবং শুধু রোগী সেবার জন্য ব্যবহৃত হবে।",
        benefitsTitle: "আপনি যা পাবেন",
        b1: "ডাক্তারদের তৈরি চিকিৎসা পরবর্তী সহজ চেকলিস্ট",
        b2: "রুট ক্যানাল, ইমপ্লান্ট ও অন্যান্য যত্নের নির্দেশিকা",
        b3: "৭ দিনের জন্য যেকোনো সময় প্রিভিউ ও ডাউনলোড সুবিধা",
        b4: "১০০% ফ্রি — কোনো চার্জ বা লগইন ঝামেলা নেই",
        countNote: guideCount > 0 ? `${guideCount}টি ফ্রি PDF গাইড এখনই রেডি আছে` : "নতুন গাইড নিয়মিত যুক্ত করা হয়",
      }
    : {
        backHome: "Back to Home",
        badge: "Free Patient Resource",
        nameLabel: "Full Name",
        namePlaceholder: "e.g., Rafiul Islam",
        phoneLabel: "Phone Number",
        phonePlaceholder: "01XXXXXXXXX",
        genderLabel: "Gender",
        optional: "(Optional)",
        genderPlaceholder: "Select gender",
        male: "Male",
        female: "Female",
        other: "Other",
        preferNot: "Prefer not to say",
        ageLabel: "Age",
        agePlaceholder: "e.g., 28",
        emailLabel: "Email",
        emailPlaceholder: "name@example.com",
        submit: "Unlock & View Free PDF Guides",
        submitting: "Unlocking guides...",
        privacy: "Your information is kept strictly private and only used for patient care.",
        benefitsTitle: "What You Will Unlock",
        b1: "Doctor-prepared post-treatment care checklists",
        b2: "Easy-to-follow tips for Root Canal, Implants & more",
        b3: "Instant preview & download access for 7 days",
        b4: "100% free — no account or password required",
        countNote:
          guideCount > 0
            ? `${guideCount} free PDF guide${guideCount === 1 ? "" : "s"} ready to unlock`
            : "Fresh aftercare PDFs are added regularly by our doctors",
      };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setError(isBn ? "অনুগ্রহ করে আপনার পুরো নাম লিখুন।" : "Please enter your full name.");
      return;
    }

    if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(trimmedPhone)) {
      setError(
        isBn
          ? "সঠিক বাংলাদেশী মোবাইল নাম্বার দিন (যেমন: 01710077399)।"
          : "Please enter a valid Bangladeshi mobile number (e.g. 01710077399)."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/guides/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          phone: trimmedPhone,
          gender,
          age: age.trim() === "" ? null : Number(age),
          email: email.trim(),
          lang,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(
          data.error ||
            (isBn ? "সাবমিট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।" : "Something went wrong. Please try again.")
        );
        setSubmitting(false);
        return;
      }

      router.push(data.redirectTo || lp(lang, "/free-guides/library"));
      router.refresh();
    } catch {
      setError(
        isBn ? "নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।" : "Network error. Please try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--ivory)] pt-[92px] pb-28 md:pt-[116px] md:pb-20">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <Link
          href={lp(lang, "/")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-60)] transition hover:text-[var(--plum-700)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {copy.backHome}
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left editorial intro */}
          <div className="lg:col-span-5 lg:pt-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--green-100)] px-3.5 py-1 text-xs font-semibold text-[var(--green-700)]">
              <Gift className="h-3.5 w-3.5" />
              {copy.badge}
            </span>

            <h1 className="font-display mt-4 text-3xl font-semibold leading-tight text-[var(--plum-700)] sm:text-4xl lg:text-[2.65rem]">
              {title}
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-[var(--ink-60)] sm:text-base">
              {subtitle}
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-[var(--plum-700)]/10 bg-white px-4 py-2.5 text-xs font-semibold text-[var(--plum-700)] shadow-sm">
              <FileText className="h-4 w-4 text-[var(--green-500)]" />
              {copy.countNote}
            </div>

            <div className="mt-8 rounded-3xl border border-[var(--ink)]/10 bg-[var(--cream)] p-6">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                <Sparkles className="h-4 w-4 text-[var(--plum-700)]" />
                {copy.benefitsTitle}
              </h2>
              <ul className="mt-4 space-y-3">
                {[copy.b1, copy.b2, copy.b3, copy.b4].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--ink)]/85">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--green-700)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right lead form card */}
          <div className="lg:col-span-7">
            <div className="rounded-[2rem] border border-[var(--ink)]/10 bg-white p-6 shadow-[0_24px_60px_-24px_rgba(42,26,74,0.18)] sm:p-8 md:p-10">
              <div className="mb-6 flex items-center gap-3 border-b border-[var(--ink)]/10 pb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--plum-100)] text-[var(--plum-700)]">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold text-[var(--plum-700)]">
                    {isBn ? "আপনার তথ্য দিন" : "Enter Your Details"}
                  </h2>
                  <p className="text-xs text-[var(--ink-60)]">
                    {isBn
                      ? "তারকা (*) চিহ্নিত ঘরগুলো আবশ্যক"
                      : "Fields marked with * are required"}
                  </p>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Name (required) */}
                  <div className="sm:col-span-2">
                    <label htmlFor="guide-name" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                      {copy.nameLabel} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="guide-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={copy.namePlaceholder}
                      autoComplete="name"
                      className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-3 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--green-500)] focus:bg-white focus:ring-2 focus:ring-[var(--green-500)]/20"
                    />
                  </div>

                  {/* Phone (required) */}
                  <div className="sm:col-span-2">
                    <label htmlFor="guide-phone" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                      {copy.phoneLabel} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="guide-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={copy.phonePlaceholder}
                      autoComplete="tel"
                      className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-3 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--green-500)] focus:bg-white focus:ring-2 focus:ring-[var(--green-500)]/20"
                    />
                  </div>

                  {/* Gender (optional) */}
                  <div>
                    <label htmlFor="guide-gender" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                      {copy.genderLabel}{" "}
                      <span className="text-xs font-normal text-[var(--ink-60)]">{copy.optional}</span>
                    </label>
                    <select
                      id="guide-gender"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-3 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--green-500)] focus:bg-white focus:ring-2 focus:ring-[var(--green-500)]/20"
                    >
                      <option value="">{copy.genderPlaceholder}</option>
                      <option value="male">{copy.male}</option>
                      <option value="female">{copy.female}</option>
                      <option value="other">{copy.other}</option>
                      <option value="prefer_not_to_say">{copy.preferNot}</option>
                    </select>
                  </div>

                  {/* Age (optional) */}
                  <div>
                    <label htmlFor="guide-age" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                      {copy.ageLabel}{" "}
                      <span className="text-xs font-normal text-[var(--ink-60)]">{copy.optional}</span>
                    </label>
                    <input
                      id="guide-age"
                      type="number"
                      min={1}
                      max={120}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder={copy.agePlaceholder}
                      className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-3 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--green-500)] focus:bg-white focus:ring-2 focus:ring-[var(--green-500)]/20"
                    />
                  </div>

                  {/* Email (optional) */}
                  <div className="sm:col-span-2">
                    <label htmlFor="guide-email" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                      {copy.emailLabel}{" "}
                      <span className="text-xs font-normal text-[var(--ink-60)]">{copy.optional}</span>
                    </label>
                    <input
                      id="guide-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={copy.emailPlaceholder}
                      autoComplete="email"
                      className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-3 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--green-500)] focus:bg-white focus:ring-2 focus:ring-[var(--green-500)]/20"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--green-500)] px-6 py-4 text-sm font-semibold text-white shadow-md transition hover:bg-[var(--green-700)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {copy.submitting}
                    </>
                  ) : (
                    <>
                      {copy.submit}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[var(--ink-60)]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--green-700)]" />
                  {copy.privacy}
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
