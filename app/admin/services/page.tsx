"use client";

import { useEffect, useState } from "react";
import { Stethoscope, Plus, Trash2, Edit2, X, ExternalLink, Loader2, ListPlus } from "lucide-react";
import type { DbService } from "@/lib/data/db";
import AdminMediaPicker from "@/components/admin/AdminMediaPicker";

export default function AdminServicesPage() {
  const [services, setServices] = useState<DbService[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingService, setEditingService] = useState<Partial<DbService> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchServices = async () => {
    try {
      const res = await fetch("/api/admin/services");
      const data = await res.json();
      if (data.services) setServices(data.services);
    } catch (e) {
      console.error("Error fetching services:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleStartAdd = () => {
    setEditingService({
      slug: "",
      name_en: "",
      name_bn: "",
      short_en: "",
      short_bn: "",
      intro_en: "",
      intro_bn: "",
      img: "/services/01_microscope.jpg",
      groups: [{ title: "Treatment Options", items: [{ name: "Standard Procedure", d: "Professional clinical dental procedure." }] }],
      order_index: services.length + 1,
      is_active: true,
    });
    setError("");
  };

  const handleStartEdit = (svc: DbService) => {
    setEditingService(svc);
    setError("");
  };

  const handleAddTreatmentItem = () => {
    if (!editingService) return;
    const currentGroups = [...(editingService.groups || [{ title: "Treatments", items: [] }])];
    if (currentGroups.length === 0) {
      currentGroups.push({ title: "Treatments", items: [] });
    }
    currentGroups[0].items.push({ name: "New Treatment", d: "Detailed description of the clinical treatment." });
    setEditingService({ ...editingService, groups: currentGroups });
  };

  const handleRemoveTreatmentItem = (itemIndex: number) => {
    if (!editingService || !editingService.groups?.[0]) return;
    const currentGroups = [...editingService.groups];
    currentGroups[0].items = currentGroups[0].items.filter((_, idx) => idx !== itemIndex);
    setEditingService({ ...editingService, groups: currentGroups });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;

    if (!editingService.slug?.trim() || !editingService.name_en?.trim() || !editingService.short_en?.trim()) {
      setError("Please fill in the service slug, name, and short description.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        ...editingService,
        name_bn: editingService.name_bn || editingService.name_en,
        short_bn: editingService.short_bn || editingService.short_en,
        intro_bn: editingService.intro_bn || editingService.intro_en,
        order_index: editingService.order_index ?? services.length + 1,
        is_active: editingService.is_active !== false,
      };

      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save service.");
        setSaving(false);
        return;
      }

      setEditingService(null);
      fetchServices();
    } catch {
      setError("Failed to communicate with server.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (idOrSlug: string) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      await fetch(`/api/admin/services?id=${idOrSlug}`, { method: "DELETE" });
      fetchServices();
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
            Specialized Dental Services CMS
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-60)]">
            Manage the 10 core clinical services, descriptions in English and Bangla, and treatment items.
          </p>
        </div>
        <button
          onClick={handleStartAdd}
          className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--green-700)]"
        >
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      {/* Add / Edit Form Modal */}
      {editingService && (
        <div className="rounded-3xl border border-[var(--ink)]/15 bg-white p-6 shadow-md md:p-8">
          <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
            <h2 className="text-lg font-bold text-[var(--ink)]">
              {editingService.id ? "Edit Service" : "Add New Dental Service"}
            </h2>
            <button onClick={() => setEditingService(null)}>
              <X className="h-5 w-5 text-[var(--ink-60)]" />
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSave} className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Slug (URL path) *</label>
                <input
                  type="text"
                  required
                  value={editingService.slug || ""}
                  onChange={(e) => setEditingService({ ...editingService, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })}
                  placeholder="e.g. root-canal or dental-implants"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Display Order</label>
                <input
                  type="number"
                  value={editingService.order_index ?? 1}
                  onChange={(e) => setEditingService({ ...editingService, order_index: parseInt(e.target.value) || 1 })}
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <AdminMediaPicker
              label="Service Cover Photo"
              folder="services"
              allowClear
              value={editingService.img || ""}
              onChange={(url) => setEditingService({ ...editingService, img: url })}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Service Name (English) *</label>
                <input
                  type="text"
                  required
                  value={editingService.name_en || ""}
                  onChange={(e) => setEditingService({ ...editingService, name_en: e.target.value })}
                  placeholder="Microscopic Root Canal Treatment"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Service Name (Bangla)</label>
                <input
                  type="text"
                  value={editingService.name_bn || ""}
                  onChange={(e) => setEditingService({ ...editingService, name_bn: e.target.value })}
                  placeholder="মাইক্রোস্কোপিক রুট ক্যানেল চিকিৎসা"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Short Tagline (English) *</label>
                <input
                  type="text"
                  required
                  value={editingService.short_en || ""}
                  onChange={(e) => setEditingService({ ...editingService, short_en: e.target.value })}
                  placeholder="Save damaged teeth painlessly under optical microscope."
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Short Tagline (Bangla)</label>
                <input
                  type="text"
                  value={editingService.short_bn || ""}
                  onChange={(e) => setEditingService({ ...editingService, short_bn: e.target.value })}
                  placeholder="উন্নত ডেন্টাল মাইক্রোস্কোপের সাহায্যে দাঁত রক্ষা করুন ব্যথাহীনভাবে।"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Detailed Intro Paragraph (English)</label>
              <textarea
                rows={2}
                value={editingService.intro_en || ""}
                onChange={(e) => setEditingService({ ...editingService, intro_en: e.target.value })}
                className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
              />
            </div>

            {/* Treatment Items Sub-Manager */}
            <div className="rounded-2xl border border-[var(--ink)]/10 bg-[var(--cream)]/60 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[var(--ink)]">Treatment Sub-Procedures</h3>
                  <p className="text-xs text-[var(--ink-60)]">Detailed procedures listed on this service page</p>
                </div>
                <button
                  type="button"
                  onClick={handleAddTreatmentItem}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[var(--ink)]/15 px-3 py-1.5 text-xs font-semibold text-[var(--green-700)] hover:bg-[var(--green-100)]"
                >
                  <ListPlus className="h-3.5 w-3.5" /> Add Treatment Item
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {editingService.groups?.[0]?.items?.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 rounded-xl bg-white p-3 border border-[var(--ink)]/10">
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => {
                          const groups = [...(editingService.groups || [])];
                          groups[0].items[idx].name = e.target.value;
                          setEditingService({ ...editingService, groups });
                        }}
                        placeholder="Treatment Name (e.g. Anterior Root Canal)"
                        className="w-full rounded-lg border border-[var(--ink)]/15 px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
                      />
                      <input
                        type="text"
                        value={item.d}
                        onChange={(e) => {
                          const groups = [...(editingService.groups || [])];
                          groups[0].items[idx].d = e.target.value;
                          setEditingService({ ...editingService, groups });
                        }}
                        placeholder="Description of the treatment"
                        className="w-full rounded-lg border border-[var(--ink)]/15 px-3 py-1.5 text-xs text-[var(--ink-60)]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveTreatmentItem(idx)}
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingService.is_active !== false}
                  onChange={(e) => setEditingService({ ...editingService, is_active: e.target.checked })}
                  className="size-4 rounded accent-[var(--green-500)]"
                />
                Active (Live on Website)
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--ink)]/10">
              <button
                type="button"
                onClick={() => setEditingService(null)}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-[var(--ink-60)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Service
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Services Grid */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--green-500)]" />
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((svc) => (
            <div
              key={svc.id || svc.slug}
              className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[var(--ink)]/10 bg-white shadow-sm transition hover:shadow-md"
            >
              {svc.img ? (
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--green-100)]">
                  <img src={svc.img} alt={svc.name_en} className="h-full w-full object-cover" />
                </div>
              ) : (
                <div className="aspect-[16/9] w-full bg-[var(--green-100)] flex items-center justify-center">
                  <Stethoscope className="h-10 w-10 text-[var(--green-700)]" />
                </div>
              )}

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-lg text-[var(--ink)]">{svc.name_en}</h3>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStartEdit(svc)}
                      className="rounded-lg p-1.5 text-[var(--green-700)] hover:bg-[var(--green-100)]"
                      title="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(svc.id || svc.slug)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-1 text-xs text-[var(--green-700)] font-medium">{svc.name_bn}</p>
                <p className="mt-2 text-xs text-[var(--ink-60)] flex-1">{svc.short_en}</p>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--ink)]/10 pt-3 text-xs">
                  <a
                    href={`/services/${svc.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--green-700)] hover:underline"
                  >
                    View Page <ExternalLink className="h-3 w-3" />
                  </a>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      svc.is_active ? "bg-emerald-100 text-emerald-800" : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {svc.is_active ? "Active" : "Hidden"}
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
