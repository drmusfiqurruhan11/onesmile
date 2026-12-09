"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  X,
  ExternalLink,
  Loader2,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import type { DbGalleryItem } from "@/lib/data/db";
import AdminMediaPicker from "@/components/admin/AdminMediaPicker";

const CATEGORIES = [
  { value: "lounge", label: "Home Lounge Showcase" },
  { value: "clinic", label: "Clinic & Interior" },
  { value: "treatments", label: "Treatments & Cases" },
  { value: "microscope", label: "Microscope Room" },
  { value: "smile-makeover", label: "Smile Makeovers" },
  { value: "equipment", label: "Modern Equipment" },
];

const DEFAULT_LOUNGE_SLOTS = [
  { title_en: "Reception lounge", title_bn: "রিসেপশন লাউঞ্জ", order_index: 1 },
  { title_en: "Microscope suite", title_bn: "মাইক্রোস্কোপ স্যুট", order_index: 2 },
  { title_en: "Treatment room", title_bn: "ট্রিটমেন্ট রুম", order_index: 3 },
  { title_en: "Sterilisation zone", title_bn: "জীবাণুমুক্তকরণ জোন", order_index: 4 },
  { title_en: "Consultation room", title_bn: "কনসালটেশন রুম", order_index: 5 },
];

export default function AdminGalleryPage() {
  const [items, setItems] = useState<DbGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [editingItem, setEditingItem] = useState<Partial<DbGalleryItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchGallery = async () => {
    try {
      const res = await fetch("/api/admin/gallery");
      const data = await res.json();
      if (data.gallery) setItems(data.gallery);
    } catch (e) {
      console.error("Error fetching gallery:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const handleStartAdd = (category: DbGalleryItem["category"] = "clinic") => {
    setEditingItem({
      title_en: "",
      title_bn: "",
      image_url: "",
      category,
      caption_en: "",
      caption_bn: "",
      order_index: items.length + 1,
      is_active: true,
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStartLoungeSlot = (slot: {
    title_en: string;
    title_bn: string;
    order_index: number;
  }) => {
    setEditingItem({
      title_en: slot.title_en,
      title_bn: slot.title_bn,
      image_url: "",
      category: "lounge",
      caption_en: "",
      caption_bn: "",
      order_index: slot.order_index,
      is_active: true,
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStartEdit = (item: DbGalleryItem) => {
    setEditingItem(item);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    if (!editingItem.image_url?.trim()) {
      setError("Please upload or choose an image.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingItem),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save gallery photo.");
        setSaving(false);
        return;
      }

      setEditingItem(null);
      await fetchGallery();
    } catch {
      setError("Failed to communicate with server.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this photo from the gallery?")) return;
    try {
      await fetch(`/api/admin/gallery?id=${id}`, { method: "DELETE" });
      await fetchGallery();
    } catch (e) {
      console.error("Delete failed:", e);
    }
  };

  const loungeItems = items.filter((i) => i.category === "lounge");
  const unconfiguredDefaultSlots = DEFAULT_LOUNGE_SLOTS.filter(
    (slot) =>
      !loungeItems.some(
        (item) => item.title_en?.trim().toLowerCase() === slot.title_en.toLowerCase()
      )
  );

  const filteredItems =
    filterCategory === "all" ? items : items.filter((i) => i.category === filterCategory);

  return (
    <div className="space-y-10 pb-10">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--plum-700)] sm:text-3xl">
            Gallery & Home Lounge Photos
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-60)]">
            Manage the Home Page &ldquo;Not a clinic. A lounge.&rdquo; showcase photos as well as clinic, treatment, and smile portfolio photos.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => handleStartAdd("lounge")}
            className="flex items-center gap-2 rounded-full bg-[var(--plum-600)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--plum-700)]"
          >
            <Plus className="h-4 w-4" /> Add Lounge Photo
          </button>
          <button
            onClick={() => handleStartAdd("clinic")}
            className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--green-700)]"
          >
            <Plus className="h-4 w-4" /> Add Gallery Photo
          </button>
        </div>
      </div>

      {/* Add / Edit Form Modal */}
      {editingItem && (
        <div className="rounded-3xl border border-[var(--ink)]/15 bg-white p-6 shadow-md md:p-8">
          <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
            <h2 className="text-lg font-bold text-[var(--ink)]">
              {editingItem.id
                ? editingItem.category === "lounge"
                  ? "Edit Home Lounge Photo"
                  : "Edit Gallery Photo"
                : editingItem.category === "lounge"
                  ? "Add Home Lounge Photo"
                  : "Add Gallery Photo"}
            </h2>
            <button onClick={() => setEditingItem(null)}>
              <X className="h-5 w-5 text-[var(--ink-60)]" />
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <AdminMediaPicker
              label={
                editingItem.category === "lounge"
                  ? "Home Lounge Photo (Shown in 'Not a clinic. A lounge.')"
                  : "Gallery Photo"
              }
              folder="gallery"
              required
              value={editingItem.image_url || ""}
              onChange={(url) => setEditingItem({ ...editingItem, image_url: url })}
              onUploaded={({ originalName }) => {
                if (!editingItem.title_en?.trim()) {
                  const cleanTitle = originalName
                    .replace(/\.[^.]+$/, "")
                    .replace(/[_-]+/g, " ")
                    .trim();
                  setEditingItem((prev) =>
                    prev ? { ...prev, title_en: prev.title_en || cleanTitle } : prev
                  );
                }
              }}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                  Title / Pill Label (English)
                </label>
                <input
                  type="text"
                  value={editingItem.title_en || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, title_en: e.target.value })}
                  placeholder="e.g. Reception lounge"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                  Title / Pill Label (Bangla)
                </label>
                <input
                  type="text"
                  value={editingItem.title_bn || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, title_bn: e.target.value })}
                  placeholder="যেমন: রিসেপশন লাউঞ্জ"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Category</label>
                <select
                  value={editingItem.category || "clinic"}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value as any })}
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Order Index</label>
                <input
                  type="number"
                  value={editingItem.order_index ?? 1}
                  onChange={(e) => setEditingItem({ ...editingItem, order_index: parseInt(e.target.value) || 1 })}
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingItem.is_active !== false}
                  onChange={(e) => setEditingItem({ ...editingItem, is_active: e.target.checked })}
                  className="size-4 rounded accent-[var(--green-500)]"
                />
                Active (Visible publicly)
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--ink)]/10">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-[var(--ink-60)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Photo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================
          SECTION 1: HOME PAGE "THE LOUNGE" (Not a clinic. A lounge.)
         ======================================================================== */}
      <section className="rounded-3xl border border-[var(--plum-600)]/20 bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-3 border-b border-[var(--ink)]/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[var(--plum-700)]" />
              <h2 className="font-display text-xl font-bold text-[var(--plum-700)] sm:text-2xl">
                Home Page: The Lounge Showcase (&ldquo;Not a clinic. A lounge.&rdquo;)
              </h2>
            </div>
            <p className="mt-1 text-sm text-[var(--ink-60)]">
              Photos uploaded here appear directly in the{" "}
              <a
                href="/#lounge"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--green-700)] hover:underline"
              >
                THE LOUNGE <ExternalLink className="h-3 w-3" />
              </a>{" "}
              carousel on the Home page.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleStartAdd("lounge")}
            className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--plum-600)]/25 bg-[var(--plum-100)] px-4 py-2 text-xs font-semibold text-[var(--plum-700)] hover:bg-[var(--plum-600)] hover:text-white transition"
          >
            <Plus className="h-3.5 w-3.5" /> Add Custom Lounge Space
          </button>
        </div>

        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-[var(--green-500)]" />
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Uploaded Lounge Photos */}
            {loungeItems.map((item) => (
              <div
                key={item.id}
                className="group overflow-hidden rounded-3xl border border-[var(--ink)]/10 bg-[var(--cream)]/50 shadow-sm transition hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--green-100)]">
                  <img
                    src={item.image_url}
                    alt={item.title_en || "Lounge photo"}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[var(--plum-700)] shadow-sm">
                    {item.title_en || item.title_bn || "Lounge Space"}
                  </span>
                </div>

                <div className="flex items-center justify-between px-4 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--ink)]">
                      {item.title_bn || item.title_en}
                    </p>
                    <p className="text-[11px] text-[var(--ink-60)]">
                      Order #{item.order_index} · {item.is_active ? "Active" : "Hidden"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      className="rounded-lg p-1.5 text-[var(--green-700)] hover:bg-[var(--green-100)]"
                      title="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id!)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Quick-Upload Placeholders for Default Lounge Spaces not yet uploaded */}
            {unconfiguredDefaultSlots.map((slot) => (
              <button
                key={slot.title_en}
                type="button"
                onClick={() => handleStartLoungeSlot(slot)}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-dashed border-[var(--green-500)]/40 bg-[var(--green-100)]/45 p-5 text-left transition hover:border-[var(--green-700)] hover:bg-[var(--green-100)]"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--plum-700)] shadow-sm">
                    {slot.title_en}
                  </span>
                  <span className="rounded-full bg-[var(--green-500)]/15 p-2 text-[var(--green-700)] group-hover:bg-[var(--green-500)] group-hover:text-white transition">
                    <UploadCloud className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-8">
                  <p className="text-sm font-semibold text-[var(--ink)]">{slot.title_bn}</p>
                  <p className="mt-0.5 text-xs text-[var(--ink-60)]">
                    Click to upload photo for &ldquo;{slot.title_en}&rdquo;
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* ========================================================================
          SECTION 2: ALL GALLERY & PORTFOLIO PHOTOS
         ======================================================================== */}
      <section className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterCategory("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filterCategory === "all"
                ? "bg-[var(--green-500)] text-white"
                : "bg-white text-[var(--ink)] border border-[var(--ink)]/15 hover:bg-[var(--cream)]"
            }`}
          >
            All Categories ({items.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setFilterCategory(cat.value)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                filterCategory === cat.value
                  ? "bg-[var(--green-500)] text-white"
                  : "bg-white text-[var(--ink)] border border-[var(--ink)]/15 hover:bg-[var(--cream)]"
              }`}
            >
              {cat.label} ({items.filter((i) => i.category === cat.value).length})
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--green-500)]" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-12 text-center text-sm text-[var(--ink-60)]">
            No photos found in this category.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="group overflow-hidden rounded-3xl border border-[var(--ink)]/10 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[var(--green-100)]">
                  <img
                    src={item.image_url}
                    alt={item.title_en || "Gallery image"}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/icon.png";
                    }}
                  />
                  <span className="absolute top-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                    {item.category}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-sm text-[var(--ink)] truncate">
                    {item.title_bn || item.title_en || "Untitled Case"}
                  </h3>

                  <div className="mt-3 flex items-center justify-between border-t border-[var(--ink)]/10 pt-2 text-xs">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        item.is_active ? "bg-emerald-100 text-emerald-800" : "bg-neutral-100 text-neutral-600"
                      }`}
                    >
                      {item.is_active ? "Active" : "Hidden"}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleStartEdit(item)}
                        className="rounded-lg p-1.5 text-[var(--green-700)] hover:bg-[var(--green-100)]"
                        title="Edit"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id!)}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
