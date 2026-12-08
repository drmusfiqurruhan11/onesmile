"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  Search,
  Phone,
  MessageSquare,
  Clock,
  User,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import type { DbAppointment } from "@/lib/data/db";

export default function AdminBookingsPage() {
  const [appointments, setAppointments] = useState<DbAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/bookings");
      const data = await res.json();
      if (data.appointments) {
        setAppointments(data.appointments);
      }
    } catch (e) {
      console.error("Error fetching bookings:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleUpdateStatus = async (id: string, status: DbAppointment["status"]) => {
    setUpdatingId(id);
    try {
      await fetch("/api/admin/bookings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
    } catch (e) {
      console.error("Failed to update status:", e);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = appointments.filter((a) => {
    const matchesSearch =
      a.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.phone.includes(searchTerm) ||
      (a.treatment || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--plum-700)] sm:text-3xl">
            Appointments & Patient Inquiries
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-60)]">
            Review incoming booking leads submitted via the website booking form, update consultation status, and contact patients.
          </p>
        </div>
        <button
          onClick={fetchAppointments}
          disabled={loading}
          className="flex items-center gap-2 rounded-full border border-[var(--ink)]/15 bg-white px-4 py-2 text-xs font-semibold text-[var(--ink)] shadow-sm hover:bg-[var(--cream)]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--ink)]/10 bg-white p-4 shadow-sm">
        <div className="relative min-w-[240px] flex-1 sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-60)]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search patient, phone, treatment..."
            className="w-full rounded-2xl border border-[var(--ink)]/15 bg-white py-2 pl-10 pr-4 text-xs text-[var(--ink)] outline-none focus:border-[var(--green-500)]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {["all", "pending", "confirmed", "completed", "cancelled"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? "bg-[var(--green-500)] text-white"
                  : "bg-white text-[var(--ink)] border border-[var(--ink)]/15 hover:bg-[var(--cream)]"
              }`}
            >
              {st} (
              {st === "all"
                ? appointments.length
                : appointments.filter((a) => a.status === st).length}
              )
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--green-500)]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-12 text-center text-sm text-[var(--ink-60)]">
          No appointments found matching your query.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-[var(--ink)]/10 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--ink)]/10 bg-[var(--cream)]/60 text-xs font-semibold uppercase text-[var(--ink-60)]">
                  <th className="py-3.5 px-6">Patient</th>
                  <th className="py-3.5 px-4">Direct Contact</th>
                  <th className="py-3.5 px-4">Requested Service</th>
                  <th className="py-3.5 px-4">Preferred Slot</th>
                  <th className="py-3.5 px-4">Doctor</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 pr-6 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ink)]/10">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-[var(--cream)]/40 transition">
                    <td className="py-4 px-6">
                      <div className="font-bold text-[var(--ink)]">{a.patient_name}</div>
                      {a.notes && (
                        <p className="mt-1 text-xs text-[var(--ink-60)] max-w-xs line-clamp-2">
                          Note: {a.notes}
                        </p>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-semibold text-xs text-[var(--ink)]">{a.phone}</div>
                      <div className="mt-1 flex items-center gap-2">
                        <a
                          href={`tel:${a.phone}`}
                          className="inline-flex items-center gap-1 rounded-md bg-[var(--green-100)] px-2 py-0.5 text-[11px] font-semibold text-[var(--green-700)] hover:bg-[var(--green-300)]"
                        >
                          <Phone className="h-3 w-3" /> Call
                        </a>
                        <a
                          href={`https://wa.me/88${a.phone.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-200"
                        >
                          <MessageSquare className="h-3 w-3" /> WhatsApp
                        </a>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-xs font-medium text-[var(--ink)]">
                      {a.treatment || "General Consultation"}
                    </td>

                    <td className="py-4 px-4 text-xs text-[var(--ink-60)]">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {a.preferred_date || "Flexible"}
                      </div>
                      <div className="text-[11px] font-semibold text-[var(--plum-700)] mt-0.5">
                        {a.preferred_time || "Any time"}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-xs text-[var(--ink-60)]">
                      {a.preferred_doctor || "Any Available"}
                    </td>

                    <td className="py-4 px-4 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                          a.status === "confirmed"
                            ? "bg-emerald-100 text-emerald-800"
                            : a.status === "completed"
                            ? "bg-blue-100 text-blue-800"
                            : a.status === "cancelled"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {a.status === "confirmed" && <CheckCircle className="h-3 w-3" />}
                        {a.status === "cancelled" && <XCircle className="h-3 w-3" />}
                        {a.status === "pending" && <AlertCircle className="h-3 w-3" />}
                        {a.status}
                      </span>
                    </td>

                    <td className="py-4 pr-6 text-right">
                      <select
                        disabled={updatingId === a.id}
                        value={a.status}
                        onChange={(e) => handleUpdateStatus(a.id!, e.target.value as any)}
                        className="rounded-xl border border-[var(--ink)]/15 bg-white px-3 py-1.5 text-xs outline-none focus:border-[var(--green-500)]"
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
        </div>
      )}
    </div>
  );
}
