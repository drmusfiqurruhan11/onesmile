"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Stethoscope,
  Users,
  Star,
  Video,
  Image as ImageIcon,
  CalendarCheck,
  FileText,
  ArrowUpRight,
  Clock,
  Phone,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import type { DbAppointment } from "@/lib/data/db";

interface DashboardStats {
  services: number;
  doctors: number;
  reviews: number;
  videos: number;
  gallery: number;
  bookings: number;
  guides: number;
  guideLeads: number;
  ratingScore: number;
  ratingCount: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    services: 10,
    doctors: 6,
    reviews: 15,
    videos: 8,
    gallery: 6,
    bookings: 1,
    guides: 0,
    guideLeads: 0,
    ratingScore: 4.8,
    ratingCount: 376,
  });
  const [recentBookings, setRecentBookings] = useState<DbAppointment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [svcRes, docRes, revRes, vidRes, galRes, bkgRes, setRes, guideRes, gLeadRes] = await Promise.all([
        fetch("/api/admin/services"),
        fetch("/api/admin/doctors"),
        fetch("/api/admin/reviews"),
        fetch("/api/admin/videos"),
        fetch("/api/admin/gallery"),
        fetch("/api/admin/bookings"),
        fetch("/api/admin/settings"),
        fetch("/api/admin/guides"),
        fetch("/api/admin/guides/leads"),
      ]);

      const [services, doctors, reviews, videos, gallery, bookings, settings, guidesData, guideLeadsData] = await Promise.all([
        svcRes.json(),
        docRes.json(),
        revRes.json(),
        vidRes.json(),
        galRes.json(),
        bkgRes.json(),
        setRes.json(),
        guideRes.json(),
        gLeadRes.json(),
      ]);

      setStats({
        services: services.services?.length || 10,
        doctors: doctors.doctors?.length || 6,
        reviews: reviews.reviews?.length || 15,
        videos: videos.videos?.length || 8,
        gallery: gallery.gallery?.length || 6,
        bookings: bookings.appointments?.length || 0,
        guides: guidesData.guides?.length || 0,
        guideLeads: guideLeadsData.leads?.length || 0,
        ratingScore: settings.settings?.rating_score || 4.8,
        ratingCount: settings.settings?.rating_count || 376,
      });

      if (bookings.appointments) {
        setRecentBookings(bookings.appointments.slice(0, 5));
      }
    } catch (e) {
      console.error("Dashboard data fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUpdateStatus = async (id: string, status: DbAppointment["status"]) => {
    try {
      await fetch("/api/admin/bookings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      fetchDashboardData();
    } catch (e) {
      console.error("Failed to update status:", e);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--green-500)]" />
      </div>
    );
  }

  const statCards = [
    { label: "Services", count: stats.services, href: "/admin/services", icon: Stethoscope, color: "bg-emerald-50 text-emerald-700" },
    { label: "Doctors", count: stats.doctors, href: "/admin/doctors", icon: Users, color: "bg-purple-50 text-purple-700" },
    { label: "Google Reviews", count: stats.reviews, sub: `Rating: ${stats.ratingScore} ★ (${stats.ratingCount})`, href: "/admin/reviews", icon: Star, color: "bg-amber-50 text-amber-700" },
    { label: "Videos & Reels", count: stats.videos, href: "/admin/videos", icon: Video, color: "bg-blue-50 text-blue-700" },
    { label: "Gallery Photos", count: stats.gallery, href: "/admin/gallery", icon: ImageIcon, color: "bg-teal-50 text-teal-700" },
    { label: "Patient Bookings", count: stats.bookings, href: "/admin/bookings", icon: CalendarCheck, color: "bg-rose-50 text-rose-700" },
    { label: "Free PDF Guides", count: stats.guides, sub: `${stats.guideLeads} lead${stats.guideLeads === 1 ? "" : "s"} collected`, href: "/admin/guides", icon: FileText, color: "bg-lime-50 text-lime-700" },
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-display text-2xl font-bold text-[var(--plum-700)] sm:text-3xl">
          Welcome to One Smile CMS
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-60)]">
          Manage services, patient reviews, Facebook Reels, YouTube videos, gallery portfolio, and appointment leads.
        </p>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group relative overflow-hidden rounded-3xl border border-[var(--ink)]/10 bg-white p-6 transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className={`rounded-2xl p-3 ${card.color}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-[var(--ink-60)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-[var(--ink-60)]">{card.label}</p>
                <h3 className="text-3xl font-bold text-[var(--ink)]">{card.count}</h3>
                {card.sub && <p className="mt-1 text-xs text-amber-600 font-semibold">{card.sub}</p>}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Bookings Section */}
      <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--ink)] sm:text-xl">Recent Booking Leads</h2>
            <p className="text-xs text-[var(--ink-60)]">Inquiries submitted from the website booking form</p>
          </div>
          <Link
            href="/admin/bookings"
            className="text-xs font-semibold text-[var(--green-700)] hover:underline"
          >
            View All ({stats.bookings})
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="py-12 text-center text-sm text-[var(--ink-60)]">
            No booking leads submitted yet.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--ink)]/10 text-xs font-semibold uppercase text-[var(--ink-60)]">
                  <th className="py-3 pr-4">Patient Name</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Treatment</th>
                  <th className="py-3 px-4">Preferred Time</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 pl-4 text-right">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ink)]/10">
                {recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[var(--cream)]/50">
                    <td className="py-4 pr-4 font-semibold text-[var(--ink)]">{b.patient_name}</td>
                    <td className="py-4 px-4 text-xs">
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3 w-3 text-[var(--green-700)]" />
                        <a href={`tel:${b.phone}`} className="hover:underline">{b.phone}</a>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs text-[var(--ink-60)]">{b.treatment || "General Checkup"}</td>
                    <td className="py-4 px-4 text-xs text-[var(--ink-60)]">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {b.preferred_date || "Flexible"} ({b.preferred_time || "Any"})
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
                          b.status === "confirmed"
                            ? "bg-emerald-100 text-emerald-800"
                            : b.status === "completed"
                            ? "bg-blue-100 text-blue-800"
                            : b.status === "cancelled"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {b.status === "confirmed" && <CheckCircle className="h-3 w-3" />}
                        {b.status === "cancelled" && <XCircle className="h-3 w-3" />}
                        {b.status === "pending" && <AlertCircle className="h-3 w-3" />}
                        {b.status}
                      </span>
                    </td>
                    <td className="py-4 pl-4 text-right text-xs">
                      <select
                        value={b.status}
                        onChange={(e) => handleUpdateStatus(b.id!, e.target.value as DbAppointment["status"])}
                        className="rounded-xl border border-[var(--ink)]/15 bg-white px-2.5 py-1 text-xs outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
