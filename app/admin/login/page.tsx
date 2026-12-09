"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  Loader2,
  GripVertical,
  ChevronsLeft,
  ChevronsRight,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import AdminDashboardSkeleton from "@/components/admin/AdminDashboardSkeleton";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CLOSED_CURTAIN_PCT = 86;
const OPEN_CURTAIN_DESKTOP_PCT = 42;
const OPEN_CURTAIN_MOBILE_PCT = 0;

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/admin";

  // Auth & Skeleton transition states
  const [checkingSession, setCheckingSession] = useState(true);
  const [skeletonState, setSkeletonState] = useState<{
    active: boolean;
    message: string;
  }>({ active: false, message: "" });

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasAuthRejection, setHasAuthRejection] = useState(false);
  const [validationHint, setValidationHint] = useState("");

  // Curtain drag-to-reveal states
  const [isDesktop, setIsDesktop] = useState(true);
  const [curtainPct, setCurtainPct] = useState(CLOSED_CURTAIN_PCT);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    startX: number;
    startPct: number;
    moved: boolean;
  } | null>(null);

  // Runaway button dodge state (-1 = left, 0 = center, 1 = right)
  const [dodgeDir, setDodgeDir] = useState<-1 | 0 | 1>(0);
  const [dodgeCount, setDodgeCount] = useState(0);

  const openTargetPct = isDesktop ? OPEN_CURTAIN_DESKTOP_PCT : OPEN_CURTAIN_MOBILE_PCT;
  const revealProgress = Math.max(
    0,
    Math.min(1, (CLOSED_CURTAIN_PCT - curtainPct) / (CLOSED_CURTAIN_PCT - openTargetPct))
  );
  const isCurtainOpen = revealProgress >= 0.72;

  const isEmailValid = EMAIL_RE.test(email.trim());
  const isPasswordValid = password.trim().length >= 6;
  const canSubmit = isEmailValid && isPasswordValid && !hasAuthRejection && !loading;

  const enterDashboardWithSkeleton = useCallback(
    (message: string) => {
      setSkeletonState({ active: true, message });
      try {
        sessionStorage.setItem("ons_cms_entered", "1");
      } catch {
        // Ignore sessionStorage restrictions
      }
      setTimeout(() => {
        router.replace(from);
        router.refresh();
      }, 2000);
    },
    [from, router]
  );

  // Detect saved browser session on mount -> 2s skeleton transition
  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.authenticated) {
          enterDashboardWithSkeleton("Saved session detected · Loading One Smile CMS...");
        } else {
          setCheckingSession(false);
        }
      })
      .catch(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, [enterDashboardWithSkeleton]);

  // Responsive breakpoint tracking
  useEffect(() => {
    const syncWidth = () => setIsDesktop(window.innerWidth >= 1024);
    syncWidth();
    window.addEventListener("resize", syncWidth);
    return () => window.removeEventListener("resize", syncWidth);
  }, []);

  // Reset dodge position once inputs become valid
  useEffect(() => {
    if (canSubmit) {
      setDodgeDir(0);
      setValidationHint("");
    }
  }, [canSubmit]);

  // Pointer drag listeners for smooth right-to-left curtain sliding
  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      if (Math.abs(dx) > 5) dragRef.current.moved = true;
      const deltaPct = (dx / Math.max(window.innerWidth, 320)) * 100;
      const next = Math.max(openTargetPct, Math.min(92, dragRef.current.startPct + deltaPct));
      setCurtainPct(next);
    };

    const handleUp = () => {
      const info = dragRef.current;
      dragRef.current = null;
      setIsDragging(false);
      if (!info) return;

      // Single click/tap on handle toggles open/close cleanly
      if (!info.moved) {
        setCurtainPct((prev) =>
          prev > (CLOSED_CURTAIN_PCT + openTargetPct) / 2 ? openTargetPct : CLOSED_CURTAIN_PCT
        );
        return;
      }

      // Snap open if dragged past threshold, otherwise settle cleanly
      setCurtainPct((prev) => (prev < 68 ? openTargetPct : CLOSED_CURTAIN_PCT));
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [isDragging, openTargetPct]);

  const startCurtainDrag = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragRef.current = {
      startX: e.clientX,
      startPct: curtainPct,
      moved: false,
    };
    setIsDragging(true);
  };

  const getMissingReason = () => {
    if (hasAuthRejection) {
      return "Incorrect credentials — edit email or password to unlock Sign In.";
    }
    if (!email.trim()) {
      return "Enter your admin email address first.";
    }
    if (!isEmailValid) {
      return "Please enter a complete, valid email (e.g. admin@onesmilebd.com).";
    }
    if (password.trim().length < 6) {
      return `Password needs at least 6 characters (${password.trim().length}/6).`;
    }
    return "";
  };

  const triggerDodge = (pointerClientX?: number, buttonEl?: HTMLButtonElement | null) => {
    if (canSubmit || loading) return;
    setDodgeCount((c) => c + 1);
    setValidationHint(getMissingReason());

    setDodgeDir((prev) => {
      if (pointerClientX !== undefined && buttonEl) {
        const rect = buttonEl.getBoundingClientRect();
        const center = rect.left + rect.width / 2;
        if (pointerClientX < center) return 1;
        if (pointerClientX > center) return -1;
      }
      return prev === 1 ? -1 : 1;
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) {
      triggerDodge();
      return;
    }

    setError("");
    setValidationHint("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed. Please verify your credentials.");
        setHasAuthRejection(true);
        setLoading(false);
        setDodgeDir(-1);
        return;
      }

      enterDashboardWithSkeleton("Authenticated · Launching One Smile Control Panel...");
    } catch {
      setError("Unable to connect to the authentication service.");
      setLoading(false);
    }
  };

  if (skeletonState.active) {
    return <AdminDashboardSkeleton message={skeletonState.message} durationMs={2000} />;
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#2f3a17] text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--green-300)]" />
          <p className="text-xs font-medium tracking-widest uppercase text-white/75">
            One Smile CMS
          </p>
        </div>
      </div>
    );
  }

  const dodgeTranslatePx = dodgeDir === 0 ? 0 : dodgeDir * (isDesktop ? 82 : 48);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[var(--ivory)] select-none">
      {/* Subtle Architectural Background Grid on the Revealed Workspace Side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(circle at 80% 20%, rgba(147,176,60,0.16), transparent 45%), radial-gradient(circle at 70% 85%, rgba(90,64,155,0.10), transparent 45%)",
        }}
      />

      {/* RIGHT / REVEALED LOGIN STAGE */}
      <div
        className={`relative z-10 flex h-full items-center justify-center px-4 py-8 transition-all duration-300 ${
          isCurtainOpen ? "overflow-y-auto" : "overflow-hidden"
        }`}
        style={{
          paddingLeft: isDesktop ? `${Math.max(0, curtainPct)}%` : undefined,
        }}
      >
        <div
          className={`w-full max-w-md transition-all ${
            isDragging ? "duration-75" : "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          }`}
          style={{
            transform: `translateX(${(1 - revealProgress) * (isDesktop ? -110 : 60)}px) scale(${
              0.92 + revealProgress * 0.08
            })`,
            opacity: isDesktop ? 0.15 + revealProgress * 0.85 : revealProgress > 0.1 ? 1 : 0,
            pointerEvents: revealProgress > 0.55 ? "auto" : "none",
          }}
        >
          <div className="overflow-hidden rounded-[2rem] border border-[var(--ink)]/10 bg-white/95 p-8 shadow-[0_28px_70px_rgba(28,23,38,0.12)] backdrop-blur-md sm:p-10">
            {/* Mobile Re-open Curtain Pill */}
            {!isDesktop && isCurtainOpen && (
              <div className="mb-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setCurtainPct(CLOSED_CURTAIN_PCT)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--green-100)] px-3 py-1 text-[11px] font-semibold text-[var(--green-700)]"
                >
                  <ChevronsRight className="h-3.5 w-3.5" /> Slide cover back
                </button>
              </div>
            )}

            <div className="text-center">
              <div className="inline-flex items-center justify-center rounded-2xl bg-[var(--green-100)] p-3.5 text-[var(--green-700)] shadow-inner">
                <ShieldCheck className="h-8 w-8 text-[var(--green-700)]" />
              </div>
              <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-[var(--ink)]">
                One Smile CMS
              </h1>
              <p className="mt-1 text-sm text-[var(--ink-60)]">
                Administrator Authentication Portal
              </p>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-7 space-y-5 select-text" noValidate>
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)]">
                    Admin Email
                  </label>
                  {email.trim().length > 0 && (
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        isEmailValid ? "text-emerald-700" : "text-amber-600"
                      }`}
                    >
                      {isEmailValid ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Valid
                        </>
                      ) : (
                        "Incomplete email"
                      )}
                    </span>
                  )}
                </div>
                <div className="relative mt-2">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--ink-60)]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (hasAuthRejection) setHasAuthRejection(false);
                      if (error) setError("");
                    }}
                    placeholder="admin@onesmilebd.com"
                    className={`w-full rounded-2xl border bg-white py-3.5 pl-11 pr-4 text-sm text-[var(--ink)] outline-none transition focus:ring-2 ${
                      email.trim().length > 0 && !isEmailValid
                        ? "border-amber-300 focus:border-amber-500 focus:ring-amber-500/20"
                        : "border-[var(--ink)]/15 focus:border-[var(--green-500)] focus:ring-[var(--green-500)]/20"
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)]">
                    Password
                  </label>
                  {password.length > 0 && (
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        isPasswordValid ? "text-emerald-700" : "text-amber-600"
                      }`}
                    >
                      {isPasswordValid ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> Ready
                        </>
                      ) : (
                        `${password.trim().length}/6+ chars`
                      )}
                    </span>
                  )}
                </div>
                <div className="relative mt-2">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--ink-60)]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (hasAuthRejection) setHasAuthRejection(false);
                      if (error) setError("");
                    }}
                    placeholder="••••••••••••"
                    className={`w-full rounded-2xl border bg-white py-3.5 pl-11 pr-11 text-sm text-[var(--ink)] outline-none transition focus:ring-2 ${
                      password.length > 0 && !isPasswordValid
                        ? "border-amber-300 focus:border-amber-500 focus:ring-amber-500/20"
                        : "border-[var(--ink)]/15 focus:border-[var(--green-500)] focus:ring-[var(--green-500)]/20"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-60)] hover:text-[var(--ink)]"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Validation-Aware Runaway / Dodging Submit Button */}
              <div className="pt-1">
                <div className="relative flex h-14 w-full items-center justify-center">
                  <button
                    type={canSubmit ? "submit" : "button"}
                    aria-disabled={!canSubmit}
                    onMouseEnter={(e) => {
                      if (!canSubmit) triggerDodge(e.clientX, e.currentTarget);
                    }}
                    onPointerDown={(e) => {
                      if (!canSubmit) {
                        e.preventDefault();
                        triggerDodge(e.clientX, e.currentTarget);
                      }
                    }}
                    onClick={(e) => {
                      if (!canSubmit) {
                        e.preventDefault();
                        triggerDodge(e.clientX, e.currentTarget);
                      }
                    }}
                    style={{
                      transform: `translateX(${dodgeTranslatePx}px)`,
                    }}
                    className={`flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold shadow-lg transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                      canSubmit
                        ? "w-full cursor-pointer bg-[var(--green-500)] text-white hover:bg-[var(--green-700)]"
                        : "w-auto px-6 cursor-not-allowed bg-[var(--green-500)]/85 text-white/95 ring-2 ring-amber-300/60"
                    }`}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Verifying...
                      </>
                    ) : (
                      <>
                        Sign in to Dashboard <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>

                {validationHint && !canSubmit && (
                  <p
                    role="status"
                    className="mt-2 text-center text-xs font-medium text-amber-700 animate-in fade-in duration-150"
                  >
                    {validationHint}
                    {dodgeCount >= 2 ? " ✨" : ""}
                  </p>
                )}
              </div>
            </form>

            <div className="mt-7 border-t border-[var(--ink)]/10 pt-4 text-center">
              <p className="text-xs text-[var(--ink-60)]">
                Protected by enterprise-grade cryptographic sessions and rate limiting.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* LEFT / SLIDING GREEN ARCHITECTURAL CURTAIN OVERLAY */}
      <aside
        onPointerDown={startCurtainDrag}
        style={{
          width: `${curtainPct}%`,
        }}
        className={`fixed inset-y-0 left-0 z-30 flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#2f3a17] via-[#4c621f] to-[#7a9630] text-white shadow-[24px_0_70px_rgba(28,23,38,0.28)] touch-none ${
          isDragging
            ? "cursor-grabbing transition-none"
            : "cursor-grab transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        }`}
      >
        {/* Soft Ambient Botanical Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-[var(--green-300)]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-8 size-80 rounded-full bg-[var(--plum-600)]/25 blur-3xl"
        />

        {/* Curtain Content */}
        <div
          className={`relative z-10 flex h-full flex-col justify-between p-8 sm:p-12 lg:p-14 transition-opacity duration-300 ${
            !isDesktop && curtainPct < 18 ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 backdrop-blur-md">
              <ShieldCheck className="h-4 w-4 text-[var(--green-300)]" />
              <span className="text-xs font-semibold tracking-[0.16em] uppercase">
                One Smile Dental Lounge
              </span>
            </div>
          </div>

          <div className="max-w-xl space-y-6 py-8">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--green-300)]">
              <Sparkles className="h-3.5 w-3.5" /> Uttara&apos;s First Microscope Lounge
            </p>
            <h2 className="font-display text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Slide open the lounge control portal.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
              Manage specialists, patient stories, microscope treatments, and live clinic bookings from one calm editorial workspace.
            </p>

            {/* Interactive Drag / Slide Prompt Pill */}
            <div className="pt-2">
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() =>
                  setCurtainPct(isCurtainOpen ? CLOSED_CURTAIN_PCT : openTargetPct)
                }
                className="group inline-flex items-center gap-3 rounded-full border border-white/25 bg-white/15 px-5 py-3 text-xs font-semibold tracking-wide text-white backdrop-blur-md transition hover:bg-white/25"
              >
                {isCurtainOpen ? (
                  <>
                    <span>Curtain opened · Slide right to close</span>
                    <ChevronsRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                ) : (
                  <>
                    <ChevronsLeft className="h-4 w-4 animate-pulse" />
                    <span>Drag curtain left to reveal Sign In</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-white/70">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1">
              Live Supabase Sync
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1">
              WebP Media Optimizer
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1">
              Bilingual EN / বাংলা
            </span>
          </div>
        </div>

        {/* Right-Edge Tactile Curtain Handle (Always reachable to drag left or right) */}
        <button
          type="button"
          aria-label={isCurtainOpen ? "Slide curtain right to close" : "Drag curtain left to open login"}
          onPointerDown={(e) => {
            e.stopPropagation();
            startCurtainDrag(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setCurtainPct(openTargetPct);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              setCurtainPct(CLOSED_CURTAIN_PCT);
            }
          }}
          className="group absolute inset-y-0 right-0 z-20 flex w-8 cursor-ew-resize items-center justify-center bg-gradient-to-l from-black/20 to-transparent focus:outline-none"
        >
          <span className="flex h-16 w-7 items-center justify-center rounded-l-2xl border border-r-0 border-white/30 bg-white/95 text-[var(--green-900)] shadow-xl transition group-hover:scale-105 group-hover:bg-white">
            <GripVertical className="h-4 w-4" />
          </span>
        </button>
      </aside>

      {/* Mobile floating button if curtain slid fully to 0% */}
      {!isDesktop && curtainPct < 8 && (
        <button
          type="button"
          aria-label="Open brand curtain"
          onClick={() => setCurtainPct(CLOSED_CURTAIN_PCT)}
          className="fixed left-0 top-1/2 z-40 -translate-y-1/2 rounded-r-2xl bg-[var(--green-700)] px-2 py-4 text-white shadow-lg"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#2f3a17]">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--green-300)]" />
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
