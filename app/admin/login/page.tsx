"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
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
        setLoading(false);
        return;
      }

      router.push(from);
      router.refresh();
    } catch {
      setError("Unable to connect to the authentication service.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--ivory)] px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[var(--ink)]/10 bg-white p-8 shadow-[0_24px_50px_rgba(28,23,38,0.08)] sm:p-10">
        <div className="text-center">
          <div className="inline-flex items-center justify-center rounded-2xl bg-[var(--green-100)] p-3 text-[var(--green-700)]">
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
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-8 space-y-5" noValidate>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)]">
              Admin Email
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--ink-60)]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@onesmilebd.com"
                className="w-full rounded-2xl border border-[var(--ink)]/15 bg-white py-3.5 pl-11 pr-4 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--green-500)] focus:ring-2 focus:ring-[var(--green-500)]/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)]">
              Password
            </label>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--ink-60)]" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-2xl border border-[var(--ink)]/15 bg-white py-3.5 pl-11 pr-11 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--green-500)] focus:ring-2 focus:ring-[var(--green-500)]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--ink-60)] hover:text-[var(--ink)]"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--green-500)] py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[var(--green-700)] disabled:opacity-50"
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
        </form>

        <div className="mt-8 border-t border-[var(--ink)]/10 pt-4 text-center">
          <p className="text-xs text-[var(--ink-60)]">
            Protected by enterprise-grade cryptographic sessions and rate limiting.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--ivory)]">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--green-500)]" />
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
