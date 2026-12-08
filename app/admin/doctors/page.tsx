"use client";

import { useEffect, useState } from "react";
import { Users, Plus, Trash2, Edit2, X, Star, Loader2 } from "lucide-react";
import type { DbDoctor } from "@/lib/data/db";
import AdminMediaPicker from "@/components/admin/AdminMediaPicker";

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState<DbDoctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingDoctor, setEditingDoctor] = useState<Partial<DbDoctor> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchDoctors = async () => {
    try {
      const res = await fetch("/api/admin/doctors");
      const data = await res.json();
      if (data.doctors) setDoctors(data.doctors);
    } catch (e) {
      console.error("Error fetching doctors:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleStartAdd = () => {
    setEditingDoctor({
      slug: "",
      name: "",
      initials: "",
      role_en: "",
      role_bn: "",
      creds: "",
      bio_en: "",
      bio_bn: "",
      photo_url: "",
      is_lead: false,
      order_index: doctors.length + 1,
      is_active: true,
    });
    setError("");
  };

  const handleStartEdit = (doc: DbDoctor) => {
    setEditingDoctor(doc);
    setError("");
  };

  const handleNameChange = (name: string) => {
    if (!editingDoctor) return;
    const slug = name
      .replace(/^Dr\.\s*/i, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const initials = name
      .replace(/^Dr\.\s*/i, "")
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase();

    setEditingDoctor({
      ...editingDoctor,
      name,
      slug: editingDoctor.slug || slug,
      initials: editingDoctor.initials || initials || "DR",
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoctor) return;

    if (!editingDoctor.name?.trim() || !editingDoctor.creds?.trim()) {
      setError("Please fill in doctor name and credentials.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const slug =
        editingDoctor.slug ||
        editingDoctor.name!
          .replace(/^Dr\.\s*/i, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-");

      const payload = {
        ...editingDoctor,
        slug,
        initials: editingDoctor.initials || "DR",
        role_en: editingDoctor.role_en || "Dental Surgeon",
        role_bn: editingDoctor.role_bn || "দন্ত চিকিৎসক",
        is_lead: Boolean(editingDoctor.is_lead),
        order_index: editingDoctor.order_index ?? doctors.length + 1,
        is_active: editingDoctor.is_active !== false,
      };

      const res = await fetch("/api/admin/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save doctor.");
        setSaving(false);
        return;
      }

      setEditingDoctor(null);
      fetchDoctors();
    } catch {
      setError("Failed to communicate with server.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (idOrSlug: string) => {
    if (!confirm("Are you sure you want to delete this doctor?")) return;
    try {
      await fetch(`/api/admin/doctors?id=${idOrSlug}`, { method: "DELETE" });
      fetchDoctors();
    } catch (e) {
      console.error("Delete failed:", e);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--plum-700)] sm:text-3xl">
            Doctors & Dental Specialists
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-60)]">
            Manage dental surgeon profiles, degrees, specialties, and microscope credentials.
          </p>
        </div>
        <button
          onClick={handleStartAdd}
          className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--green-700)]"
        >
          <Plus className="h-4 w-4" /> Add Doctor
        </button>
      </div>

      {/* Add / Edit Form Modal */}
      {editingDoctor && (
        <div className="rounded-3xl border border-[var(--ink)]/15 bg-white p-6 shadow-md md:p-8">
          <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
            <h2 className="text-lg font-bold text-[var(--ink)]">
              {editingDoctor.id ? "Edit Doctor Profile" : "Add Doctor Profile"}
            </h2>
            <button onClick={() => setEditingDoctor(null)}>
              <X className="h-5 w-5 text-[var(--ink-60)]" />
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Doctor Name *</label>
                <input
                  type="text"
                  required
                  value={editingDoctor.name || ""}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Dr. Md. Musfiqur Ruhan"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Initials (Badge)</label>
                <input
                  type="text"
                  value={editingDoctor.initials || ""}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, initials: e.target.value })}
                  placeholder="e.g. MR"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm uppercase"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Role (English)</label>
                <input
                  type="text"
                  value={editingDoctor.role_en || ""}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, role_en: e.target.value })}
                  placeholder="e.g. Lead Dentist · Microscope Endodontics"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Role (Bangla)</label>
                <input
                  type="text"
                  value={editingDoctor.role_bn || ""}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, role_bn: e.target.value })}
                  placeholder="e.g. প্রধান দন্ত চিকিৎসক · মাইক্রোস্কোপ এন্ডোডন্টিক্স"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                Degrees & Credentials (LOCKED FORMAT) *
              </label>
              <input
                type="text"
                required
                value={editingDoctor.creds || ""}
                onChange={(e) => setEditingDoctor({ ...editingDoctor, creds: e.target.value })}
                placeholder="e.g. BDS (SDC), FICD (USA), PGT (Japan), PGT (OMFS)"
                className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
              />
            </div>

            <AdminMediaPicker
              label="Doctor Portrait Photo (Optional — leave empty for initials)"
              folder="doctors"
              allowClear
              value={editingDoctor.photo_url || ""}
              onChange={(url) => setEditingDoctor({ ...editingDoctor, photo_url: url })}
            />

            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingDoctor.is_lead)}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, is_lead: e.target.checked })}
                  className="size-4 rounded accent-[var(--green-500)]"
                />
                Lead Dentist (Highlighted on Story Page)
              </label>

              <label className="flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingDoctor.is_active !== false}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, is_active: e.target.checked })}
                  className="size-4 rounded accent-[var(--green-500)]"
                />
                Active (Publicly visible)
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--ink)]/10">
              <button
                type="button"
                onClick={() => setEditingDoctor(null)}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-[var(--ink-60)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Doctor
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Doctors Grid */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--green-500)]" />
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {doctors.map((d) => (
            <div
              key={d.id || d.slug}
              className="flex gap-5 rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm transition hover:shadow-md md:p-8"
            >
              <div className="grid size-20 shrink-0 place-items-center rounded-full bg-[var(--green-100)] text-xl font-semibold text-[var(--plum-700)] md:size-24">
                {d.photo_url ? (
                  <img src={d.photo_url} alt={d.name} className="size-full rounded-full object-cover" />
                ) : (
                  d.initials
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-[var(--ink)] flex items-center gap-1.5">
                      {d.name}
                      {d.is_lead && (
                        <span title="Lead Dentist">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                        </span>
                      )}
                    </h3>
                    <p className="text-xs font-semibold text-[var(--green-700)]">{d.role_en}</p>
                    <p className="text-xs text-[var(--ink-60)] mt-0.5">{d.role_bn}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStartEdit(d)}
                      className="rounded-lg p-1.5 text-[var(--green-700)] hover:bg-[var(--green-100)]"
                      title="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(d.id || d.slug)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs text-[var(--ink)]/80 bg-[var(--cream)] rounded-xl p-2.5 font-medium">
                  {d.creds}
                </p>

                <div className="mt-3 flex items-center justify-between text-[11px]">
                  <span className="text-[var(--ink-60)]">Slug: /{d.slug}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      d.is_active ? "bg-emerald-100 text-emerald-800" : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {d.is_active ? "Active" : "Hidden"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
