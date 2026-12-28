"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Stethoscope,
  Users,
  Star,
  Video,
  Image as ImageIcon,
  CalendarCheck,
  FileText,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Database,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import AdminDashboardSkeleton from "@/components/admin/AdminDashboardSkeleton";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Services", href: "/admin/services", icon: Stethoscope },
  { label: "Doctors & Team", href: "/admin/doctors", icon: Users },
  { label: "Patient Reviews", href: "/admin/reviews", icon: Star },
  { label: "Videos & Reels", href: "/admin/videos", icon: Video },
  { label: "Gallery Photos", href: "/admin/gallery", icon: ImageIcon },
  { label: "Bookings & Leads", href: "/admin/bookings", icon: CalendarCheck },
  { label: "Free Guides & PDFs", href: "/admin/guides", icon: FileText },
  { label: "Site Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [enteringSkeleton, setEnteringSkeleton] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      if (!sessionStorage.getItem("ons_cms_entered")) {
        setEnteringSkeleton(true);
        timer = setTimeout(() => {
          sessionStorage.setItem("ons_cms_entered", "1");
          setEnteringSkeleton(false);
        }, 1800);
      }
    } catch {
      // Ignore sessionStorage access errors in restricted environments
    }

    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          setSupabaseConnected(Boolean(data.supabaseConnected));
        }
      })
      .catch(() => {});

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isLoginPage]);

  const handleLogout = async () => {
    try {
      try {
        sessionStorage.removeItem("ons_cms_entered");
      } catch {
        // ignore
      }
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (e) {
      console.error("Logout failed:", e);
    }
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (enteringSkeleton) {
    return (
      <AdminDashboardSkeleton
        message="Welcome back · Loading your One Smile CMS..."
        durationMs={1800}
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--ivory)] text-[var(--ink)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-[var(--ink)]/10 bg-white lg:flex">
        {/* Brand Header */}
        <div className="flex h-20 items-center justify-between border-b border-[var(--ink)]/10 px-6">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="font-display text-xl font-bold tracking-tight text-[var(--plum-700)]">
              One Smile <span className="text-[var(--green-500)]">CMS</span>
            </span>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-3 py-6">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[var(--green-500)] text-white shadow-sm"
                    : "text-[var(--ink)]/80 hover:bg-[var(--green-100)] hover:text-[var(--ink)]"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-white" : "text-[var(--green-700)]"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Database Status & Footer */}
        <div className="border-t border-[var(--ink)]/10 p-4">
          <div className="mb-4 flex items-center justify-between rounded-2xl bg-[var(--cream)] p-3 text-xs">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[var(--plum-700)]" />
              <span className="font-medium">
                {supabaseConnected ? "Supabase PostgreSQL" : "Local Resilience Mode"}
              </span>
            </div>
            {supabaseConnected ? (
              <span title="Connected to Supabase">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
              </span>
            ) : (
              <span title="Running in local fallback mode">
                <AlertCircle className="h-4 w-4 text-amber-500" />
              </span>
            )}
          </div>

          <div className="space-y-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--ink)]/15 px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--cream)]"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View Public Site
            </a>
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Body */}
      <div className="flex flex-1 flex-col">
        {/* Top Header */}
        <header className="flex h-16 items-center justify-between border-b border-[var(--ink)]/10 bg-white px-4 md:px-8 lg:h-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-[var(--ink)] hover:bg-[var(--cream)] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <h2 className="text-lg font-semibold text-[var(--ink)] md:text-xl">
              Control Panel
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:flex">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              {supabaseConnected ? "Supabase Live" : "Zero-Downtime Cache"}
            </div>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 text-xs font-semibold text-[var(--green-700)] hover:underline sm:flex"
            >
              Preview Website <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <div className="flex size-9 items-center justify-center rounded-full bg-[var(--plum-700)] text-xs font-bold text-white shadow-sm">
              AD
            </div>
          </div>
        </header>

        {/* Mobile Sidebar Modal */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative flex w-64 flex-col bg-white p-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
                <span className="font-display text-lg font-bold text-[var(--plum-700)]">
                  One Smile <span className="text-[var(--green-500)]">CMS</span>
                </span>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-4 flex-1 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium ${
                        active
                          ? "bg-[var(--green-500)] text-white"
                          : "text-[var(--ink)] hover:bg-[var(--green-100)]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="border-t border-[var(--ink)]/10 pt-4">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-xl py-2 text-xs font-semibold text-rose-600"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
