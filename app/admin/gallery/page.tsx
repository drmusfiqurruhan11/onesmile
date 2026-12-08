"use client";

import { useEffect, useState } from "react";
import { Image as ImageIcon, Plus, Trash2, Edit2, X, ExternalLink, Loader2 } from "lucide-react";
import type { DbGalleryItem } from "@/lib/data/db";
import AdminMediaPicker from "@/components/admin/AdminMediaPicker";

const CATEGORIES = [
  { value: "clinic", label: "Clinic & Interior" },
  { value: "treatments", label: "Treatments & Cases" },
  { value: "microscope", label: "Microscope Room" },
  { value: "smile-makeover", label: "Smile Makeovers" },
  { value: "equipment", label: "Modern Equipment" },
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

  const handleStartAdd = () => {
    setEditingItem({
      title_en: "",
      title_bn: "",
      image_url: "",
      category: "clinic",
      caption_en: "",
      caption_bn: "",
      order_index: items.length + 1,
      is_active: true,
    });
    setError("");
  };

  const handleStartEdit = (item: DbGalleryItem) => {
    setEditingItem(item);
    setError("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    if (!editingItem.image_url?.trim()) {
      setError("Please provide an image URL.");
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
      fetchGallery();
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
      fetchGallery();
    } catch (e) {
      console.error("Delete failed:", e);
    }
  };

  const filteredItems = filterCategory === "all" ? items : items.filter((i) => i.category === filterCategory);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--plum-700)] sm:text-3xl">
            Gallery & Case Portfolio Management
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-60)]">
            Upload or manage clinic photos, sterilization rooms, treatment cases, and smile transformations.
          </p>
        </div>
        <button
          onClick={handleStartAdd}
          className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--green-700)]"
        >
          <Plus className="h-4 w-4" /> Add Photo
        </button>
      </div>

      {/* Filter Tabs */}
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

      {/* Add / Edit Form Modal */}
      {editingItem && (
        <div className="rounded-3xl border border-[var(--ink)]/15 bg-white p-6 shadow-md md:p-8">
          <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
            <h2 className="text-lg font-bold text-[var(--ink)]">
              {editingItem.id ? "Edit Gallery Photo" : "Add Gallery Photo"}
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
              label="Gallery Photo"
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
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Title (Bangla)</label>
                <input
                  type="text"
                  value={editingItem.title_bn || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, title_bn: e.target.value })}
                  placeholder="ছবির শিরোনাম (বাংলা)"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Title (English)</label>
                <input
                  type="text"
                  value={editingItem.title_en || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, title_en: e.target.value })}
                  placeholder="Photo Title (English)"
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
                Active (Visible in Gallery)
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
    </div>
  );
}
