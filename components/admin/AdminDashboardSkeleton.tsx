"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Sparkles } from "lucide-react";

export default function AdminDashboardSkeleton({
  message = "Restoring your session & preparing One Smile CMS...",
  durationMs = 2000,
}: {
  message?: string;
  durationMs?: number;
}) {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, 12 + (elapsed / durationMs) * 88);
      setProgress(pct);
      if (elapsed < durationMs) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [durationMs]);

  return (
    <div className="relative flex min-h-screen bg-[var(--ivory)] text-[var(--ink)] overflow-hidden">
      {/* Floating Auth Verified Banner */}
      <div className="pointer-events-none fixed inset-x-0 top-5 z-50 flex justify-center px-4">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[var(--green-500)]/30 bg-white/95 px-5 py-2.5 shadow-[0_16px_40px_rgba(47,58,23,0.14)] backdrop-blur-md">
          <span className="grid size-7 place-items-center rounded-full bg-[var(--green-100)] text-[var(--green-700)]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-[200px]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--green-500)] animate-pulse" />
              <span>{message}</span>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[var(--green-100)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--green-500)] to-[var(--green-700)] transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar Skeleton */}
      <aside className="hidden w-64 flex-col border-r border-[var(--ink)]/10 bg-white lg:flex">
        <div className="flex h-20 items-center border-b border-[var(--ink)]/10 px-6">
          <div className="h-6 w-36 rounded-lg bg-[var(--green-100)] animate-pulse" />
        </div>

        <div className="flex-1 space-y-2.5 px-4 py-6">
          <div className="h-11 w-full rounded-2xl bg-[var(--green-500)]/20 animate-pulse" />
          {Array.from({ length: 7 }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 rounded-2xl px-3 py-2.5"
              style={{ animationDelay: `${idx * 70}ms` }}
            >
              <div className="size-4 rounded bg-[var(--cream)] animate-pulse" />
              <div className="h-3.5 flex-1 rounded-md bg-[var(--cream)] animate-pulse" />
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--ink)]/10 p-4 space-y-2.5">
          <div className="h-10 w-full rounded-2xl bg-[var(--cream)] animate-pulse" />
          <div className="h-8 w-full rounded-xl bg-[var(--ivory)] animate-pulse" />
        </div>
      </aside>

      {/* Main Panel Skeleton */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[var(--ink)]/10 bg-white px-4 md:px-8 lg:h-20">
          <div className="h-6 w-36 rounded-lg bg-[var(--cream)] animate-pulse" />
          <div className="flex items-center gap-3">
            <div className="hidden h-7 w-28 rounded-full bg-emerald-100/80 animate-pulse sm:block" />
            <div className="size-9 rounded-full bg-[var(--plum-100)] animate-pulse" />
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto max-w-7xl space-y-8 pt-6 lg:pt-2">
            {/* Welcome Header Skeleton */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <div className="h-8 w-64 rounded-xl bg-[var(--cream)] animate-pulse" />
                <div className="h-4 w-96 max-w-full rounded-lg bg-[var(--cream)]/80 animate-pulse" />
              </div>
              <div className="h-10 w-36 rounded-full bg-[var(--green-100)] animate-pulse" />
            </div>

            {/* KPI Cards Skeleton */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="size-11 rounded-2xl bg-[var(--green-100)] animate-pulse" />
                    <div className="h-5 w-16 rounded-full bg-[var(--cream)] animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-8 w-16 rounded-lg bg-[var(--cream)] animate-pulse" />
                    <div className="h-3.5 w-28 rounded bg-[var(--ivory)] animate-pulse" />
                  </div>
                </div>
              ))}
            </div>

            {/* Table / Content Card Skeleton */}
            <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
                <div className="h-5 w-48 rounded-lg bg-[var(--cream)] animate-pulse" />
                <div className="h-8 w-24 rounded-full bg-[var(--green-100)] animate-pulse" />
              </div>
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-4 rounded-2xl bg-[var(--ivory)] px-4 py-3.5"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="size-10 shrink-0 rounded-full bg-[var(--cream)] animate-pulse" />
                      <div className="space-y-2 flex-1 max-w-md">
                        <div className="h-3.5 w-44 rounded bg-[var(--cream)] animate-pulse" />
                        <div className="h-3 w-64 max-w-full rounded bg-white animate-pulse" />
                      </div>
                    </div>
                    <div className="h-6 w-20 rounded-full bg-[var(--green-100)] animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
