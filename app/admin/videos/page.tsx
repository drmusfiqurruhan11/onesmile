"use client";

import { useEffect, useState } from "react";
import { Video, Plus, Trash2, Edit2, Check, X, Eye, ExternalLink, Loader2, Sparkles } from "lucide-react";
import { parseVideoUrl, type ParsedVideo } from "@/lib/video-helpers";
import type { DbVideo } from "@/lib/data/db";

const TOPICS = [
  { value: "general", label: "General Dentistry / Chamber" },
  { value: "root-canal", label: "Root Canal Treatment" },
  { value: "cavity-no-pain", label: "Cavity & Fillings" },
  { value: "toothache", label: "Toothache & Emergencies" },
  { value: "crowns", label: "Crowns & Bridges" },
  { value: "whitening", label: "Teeth Whitening" },
  { value: "children", label: "Children's Dentistry" },
  { value: "orthodontics", label: "Orthodontics & Braces" },
  { value: "smile-makeover", label: "Smile Makeover / Veneers" },
  { value: "wisdom-tooth", label: "Wisdom Tooth & Surgery" },
];

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<DbVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingVideo, setEditingVideo] = useState<Partial<DbVideo> | null>(null);
  const [inputUrl, setInputUrl] = useState("");
  const [parsedPreview, setParsedPreview] = useState<ParsedVideo | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchVideos = async () => {
    try {
      const res = await fetch("/api/admin/videos");
      const data = await res.json();
      if (data.videos) {
        setVideos(data.videos);
      }
    } catch (e) {
      console.error("Error fetching videos:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  // Update live preview whenever inputUrl changes
  useEffect(() => {
    if (inputUrl.trim()) {
      const parsed = parseVideoUrl(inputUrl);
      setParsedPreview(parsed);
      if (parsed.valid) {
        setError("");
      }
    } else {
      setParsedPreview(null);
    }
  }, [inputUrl]);

  const handleStartAdd = () => {
    setEditingVideo({
      platform: "facebook_reel",
      views: "1K",
      topic: "general",
      caption_bn: "",
      caption_en: "",
      is_featured: false,
      is_active: true,
      order_index: videos.length + 1,
    });
    setInputUrl("");
    setParsedPreview(null);
    setError("");
  };

  const handleStartEdit = (video: DbVideo) => {
    setEditingVideo(video);
    setInputUrl(video.original_url);
    setError("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVideo) return;

    if (!inputUrl.trim()) {
      setError("Please enter a video URL or ID.");
      return;
    }

    const parsed = parseVideoUrl(inputUrl);
    if (!parsed.valid) {
      setError(parsed.error || "Invalid video link format.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload: DbVideo = {
        id: editingVideo.id,
        platform: parsed.platform,
        video_id: parsed.videoId,
        original_url: parsed.originalUrl,
        embed_url: parsed.embedUrl,
        views: editingVideo.views || "1K",
        topic: editingVideo.topic || "general",
        caption_en: editingVideo.caption_en || "",
        caption_bn: editingVideo.caption_bn || "",
        is_featured: Boolean(editingVideo.is_featured),
        order_index: editingVideo.order_index ?? videos.length + 1,
        is_active: editingVideo.is_active !== false,
      };

      const res = await fetch("/api/admin/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save video.");
        setSaving(false);
        return;
      }

      setEditingVideo(null);
      fetchVideos();
    } catch {
      setError("Failed to communicate with server.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this video?")) return;
    try {
      await fetch(`/api/admin/videos?id=${id}`, { method: "DELETE" });
      fetchVideos();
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
            Videos & Facebook Reels Management
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-60)]">
            Add YouTube videos or Facebook Reels with real-time preview. Controls what displays on the Home page and Gallery page.
          </p>
        </div>
        <button
          onClick={handleStartAdd}
          className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[var(--green-700)]"
        >
          <Plus className="h-4 w-4" /> Add Video / Reel
        </button>
      </div>

      {/* Add / Edit Modal */}
      {editingVideo && (
        <div className="rounded-3xl border border-[var(--ink)]/15 bg-white p-6 shadow-md md:p-8">
          <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
            <h2 className="text-lg font-bold text-[var(--ink)]">
              {editingVideo.id ? "Edit Video / Reel" : "Add New Video or Reel"}
            </h2>
            <button
              onClick={() => setEditingVideo(null)}
              className="rounded-lg p-1 text-[var(--ink-60)] hover:bg-[var(--cream)]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSave} className="mt-6 space-y-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)]">
                Video or Reel Link / ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="e.g. https://www.facebook.com/reel/1406616484921533 or https://youtu.be/..."
                className="mt-2 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--green-500)] focus:ring-2 focus:ring-[var(--green-500)]/20"
              />
              <p className="mt-1 text-xs text-[var(--ink-60)]">
                Paste any Facebook Reel link, YouTube video/shorts link, or direct Video ID.
              </p>
            </div>

            {/* LIVE PREVIEW CONTAINER */}
            {parsedPreview?.valid && (
              <div className="rounded-2xl border border-[var(--green-500)]/30 bg-[var(--green-100)]/40 p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--green-700)]">
                  <Sparkles className="h-4 w-4" /> Live Embedded Player Preview ({parsedPreview.platform === "youtube" ? "YouTube" : "Facebook Reel"} ID: {parsedPreview.videoId})
                </div>
                <div className="mt-4 flex justify-center">
                  <div className="relative h-[480px] w-[270px] overflow-hidden rounded-2xl bg-black shadow-md">
                    <iframe
                      src={parsedPreview.embedUrl}
                      title="Live Player Preview"
                      loading="lazy"
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      allowFullScreen
                      width={270}
                      height={480}
                      scrolling="no"
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)]">
                  Topic / Category
                </label>
                <select
                  value={editingVideo.topic || "general"}
                  onChange={(e) => setEditingVideo({ ...editingVideo, topic: e.target.value })}
                  className="mt-2 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--green-500)]"
                >
                  {TOPICS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)]">
                  View Count String
                </label>
                <input
                  type="text"
                  value={editingVideo.views || ""}
                  onChange={(e) => setEditingVideo({ ...editingVideo, views: e.target.value })}
                  placeholder="e.g. 1.8K or 950"
                  className="mt-2 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--green-500)]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)]">
                  Bangla Caption
                </label>
                <input
                  type="text"
                  value={editingVideo.caption_bn || ""}
                  onChange={(e) => setEditingVideo({ ...editingVideo, caption_bn: e.target.value })}
                  placeholder="ক্যাপশন (বাংলা)"
                  className="mt-2 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--green-500)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)]">
                  English Caption
                </label>
                <input
                  type="text"
                  value={editingVideo.caption_en || ""}
                  onChange={(e) => setEditingVideo({ ...editingVideo, caption_en: e.target.value })}
                  placeholder="Caption (English)"
                  className="mt-2 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--green-500)]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingVideo.is_featured)}
                  onChange={(e) => setEditingVideo({ ...editingVideo, is_featured: e.target.checked })}
                  className="size-4 rounded accent-[var(--green-500)]"
                />
                Feature on Home Page Auto-Scroller
              </label>

              <label className="flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingVideo.is_active !== false}
                  onChange={(e) => setEditingVideo({ ...editingVideo, is_active: e.target.checked })}
                  className="size-4 rounded accent-[var(--green-500)]"
                />
                Active (Visible to public)
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--ink)]/10">
              <button
                type="button"
                onClick={() => setEditingVideo(null)}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-[var(--ink-60)] hover:bg-[var(--cream)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--green-700)] disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Video
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Video Cards Grid */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--green-500)]" />
        </div>
      ) : videos.length === 0 ? (
        <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-12 text-center text-sm text-[var(--ink-60)]">
          No videos added yet. Click &ldquo;Add Video / Reel&rdquo; above.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((v) => (
            <div
              key={v.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-[var(--ink)]/10 bg-white shadow-sm transition hover:shadow-md"
            >
              {/* Preview Iframe Container */}
              <div className="relative aspect-[9/16] w-full overflow-hidden bg-black">
                <iframe
                  src={v.embed_url}
                  title={v.caption_bn || "Video preview"}
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                  scrolling="no"
                  className="absolute inset-0 h-full w-full border-0"
                />
                <div className="absolute top-2 right-2 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-semibold text-white uppercase backdrop-blur-sm">
                  {v.platform === "youtube" ? "YouTube" : "FB Reel"}
                </div>
              </div>

              {/* Details & Actions */}
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between text-xs text-[var(--ink-60)]">
                  <span className="flex items-center gap-1">
                    <Eye className="h-3 w-3" /> {v.views} views
                  </span>
                  <span className="rounded-full bg-[var(--green-100)] px-2 py-0.5 font-medium text-[var(--green-700)]">
                    {v.topic}
                  </span>
                </div>

                <p className="mt-2 flex-1 text-sm font-semibold text-[var(--ink)] line-clamp-2">
                  {v.caption_bn || v.caption_en || `Video ID: ${v.video_id}`}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--ink)]/10 pt-3">
                  <div className="flex items-center gap-2">
                    <a
                      href={v.original_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg p-1.5 text-[var(--ink-60)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
                      title="Open Original Link"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      onClick={() => handleStartEdit(v)}
                      className="rounded-lg p-1.5 text-[var(--green-700)] hover:bg-[var(--green-100)]"
                      title="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(v.id!)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      v.is_active ? "bg-emerald-100 text-emerald-800" : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {v.is_active ? "Active" : "Hidden"}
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
