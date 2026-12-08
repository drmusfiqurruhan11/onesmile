"use client";

import { useEffect, useState } from "react";
import { Star, Plus, Trash2, Edit2, Check, X, ExternalLink, Loader2, Sparkles } from "lucide-react";
import type { DbReview, DbSiteSettings } from "@/lib/data/db";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<DbReview[]>([]);
  const [settings, setSettings] = useState<DbSiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingReview, setEditingReview] = useState<Partial<DbReview> | null>(null);
  const [editingRatingStats, setEditingRatingStats] = useState(false);
  const [ratingScore, setRatingScore] = useState(4.8);
  const [ratingCount, setRatingCount] = useState(376);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      const [revRes, setRes] = await Promise.all([
        fetch("/api/admin/reviews"),
        fetch("/api/admin/settings"),
      ]);
      const revData = await revRes.json();
      const setData = await setRes.json();

      if (revData.reviews) setReviews(revData.reviews);
      if (setData.settings) {
        setSettings(setData.settings);
        setRatingScore(setData.settings.rating_score || 4.8);
        setRatingCount(setData.settings.rating_count || 376);
      }
    } catch (e) {
      console.error("Error fetching reviews:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStartAdd = () => {
    setEditingReview({
      name: "",
      rating: 5,
      text: "",
      link: "",
      when_date: "2026",
      is_featured: true,
      is_active: true,
      order_index: reviews.length + 1,
    });
    setError("");
  };

  const handleStartEdit = (review: DbReview) => {
    setEditingReview(review);
    setError("");
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;

    if (!editingReview.name?.trim() || !editingReview.text?.trim()) {
      setError("Please fill in patient name and review text.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingReview),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save review.");
        setSaving(false);
        return;
      }

      setEditingReview(null);
      fetchData();
    } catch {
      setError("Failed to communicate with server.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStats = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          rating_score: Number(ratingScore),
          rating_count: Number(ratingCount),
        }),
      });
      setEditingRatingStats(false);
      fetchData();
    } catch (e) {
      console.error("Failed to update stats:", e);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return;
    try {
      await fetch(`/api/admin/reviews?id=${id}`, { method: "DELETE" });
      fetchData();
    } catch (e) {
      console.error("Delete review failed:", e);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--plum-700)] sm:text-3xl">
            Patient Reviews & Ratings
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-60)]">
            Manage real Google reviews and verified patient testimonials displayed on the website.
          </p>
        </div>
        <button
          onClick={handleStartAdd}
          className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--green-700)]"
        >
          <Plus className="h-4 w-4" /> Add Review
        </button>
      </div>

      {/* Global Rating Score Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-[var(--green-100)] text-2xl font-bold text-[var(--plum-700)]">
            {ratingScore}
          </div>
          <div>
            <div className="flex items-center gap-1 text-amber-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="mt-1 text-xs text-[var(--ink-60)]">
              Based on <span className="font-semibold text-[var(--ink)]">{ratingCount}</span> real patient reviews on Google Maps
            </p>
          </div>
        </div>

        <button
          onClick={() => setEditingRatingStats(!editingRatingStats)}
          className="rounded-full border border-[var(--ink)]/15 px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--cream)]"
        >
          {editingRatingStats ? "Close Rating Editor" : "Edit Global Rating Stats"}
        </button>
      </div>

      {/* Rating Stats Editor Modal */}
      {editingRatingStats && (
        <form onSubmit={handleSaveStats} className="rounded-3xl border border-[var(--ink)]/15 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-bold text-[var(--ink)]">Update Global Google Rating Score & Count</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Score (e.g. 4.8)</label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={ratingScore}
                onChange={(e) => setRatingScore(parseFloat(e.target.value) || 4.8)}
                className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Total Count (e.g. 376)</label>
              <input
                type="number"
                min="0"
                value={ratingCount}
                onChange={(e) => setRatingCount(parseInt(e.target.value) || 0)}
                className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2 text-sm"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[var(--green-500)] px-6 py-2 text-xs font-semibold text-white hover:bg-[var(--green-700)]"
            >
              Update Rating Stats
            </button>
          </div>
        </form>
      )}

      {/* Add / Edit Review Modal */}
      {editingReview && (
        <div className="rounded-3xl border border-[var(--ink)]/15 bg-white p-6 shadow-md md:p-8">
          <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
            <h2 className="text-lg font-bold text-[var(--ink)]">
              {editingReview.id ? "Edit Patient Review" : "Add Patient Review"}
            </h2>
            <button onClick={() => setEditingReview(null)}>
              <X className="h-5 w-5 text-[var(--ink-60)]" />
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSaveReview} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Patient Name *</label>
                <input
                  type="text"
                  required
                  value={editingReview.name || ""}
                  onChange={(e) => setEditingReview({ ...editingReview, name: e.target.value })}
                  placeholder="e.g. Mst Tamanna"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Rating (Stars)</label>
                <select
                  value={editingReview.rating || 5}
                  onChange={(e) => setEditingReview({ ...editingReview, rating: parseInt(e.target.value) })}
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                >
                  <option value={5}>★★★★★ (5 Stars)</option>
                  <option value={4}>★★★★☆ (4 Stars)</option>
                  <option value={3}>★★★☆☆ (3 Stars)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Date / Relative Time</label>
                <input
                  type="text"
                  value={editingReview.when_date || ""}
                  onChange={(e) => setEditingReview({ ...editingReview, when_date: e.target.value })}
                  placeholder="e.g. Nov 2026 or 2025"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Google Review Link (URL)</label>
              <input
                type="url"
                value={editingReview.link || ""}
                onChange={(e) => setEditingReview({ ...editingReview, link: e.target.value })}
                placeholder="https://share.google/..."
                className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Review Text *</label>
              <textarea
                rows={4}
                required
                value={editingReview.text || ""}
                onChange={(e) => setEditingReview({ ...editingReview, text: e.target.value })}
                placeholder="Patient testimonial..."
                className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingReview.is_featured)}
                  onChange={(e) => setEditingReview({ ...editingReview, is_featured: e.target.checked })}
                  className="size-4 rounded accent-[var(--green-500)]"
                />
                Feature on Home Page
              </label>

              <label className="flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingReview.is_active !== false}
                  onChange={(e) => setEditingReview({ ...editingReview, is_active: e.target.checked })}
                  className="size-4 rounded accent-[var(--green-500)]"
                />
                Active (Public)
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--ink)]/10">
              <button
                type="button"
                onClick={() => setEditingReview(null)}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-[var(--ink-60)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--green-700)]"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Review
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--green-500)]" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="flex flex-col justify-between rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500 text-xs">
                    {Array.from({ length: r.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-xs text-[var(--ink-60)]">{r.when_date}</span>
                </div>

                <blockquote className="mt-3 text-sm text-[var(--ink)] line-clamp-4">
                  &ldquo;{r.text}&rdquo;
                </blockquote>
              </div>

              <div className="mt-6 border-t border-[var(--ink)]/10 pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-[var(--ink)]">{r.name}</h4>
                    {r.link && (
                      <a
                        href={r.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--green-700)] hover:underline"
                      >
                        Google Map Review <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStartEdit(r)}
                      className="rounded-lg p-1.5 text-[var(--green-700)] hover:bg-[var(--green-100)]"
                      title="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(r.id!)}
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
