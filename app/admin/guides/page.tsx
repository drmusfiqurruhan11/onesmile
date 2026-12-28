"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  Edit2,
  ExternalLink,
  Eye,
  FileText,
  Gift,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  Trash2,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import type {
  DbFreebieGuide,
  DbFreebieLead,
  DbFreebieSettings,
} from "@/lib/data/db";
import {
  formatBytes,
  getGuideCategoryLabel,
  GUIDE_CATEGORY_OPTIONS,
} from "@/lib/guides-helpers";

type TabKey = "guides" | "leads" | "settings";

const EMPTY_SETTINGS: DbFreebieSettings = {
  is_popup_enabled: true,
  is_mini_button_enabled: true,
  scroll_trigger_percent: 22,
  popup_badge_en: "Free Patient Gift",
  popup_badge_bn: "ফ্রি পেশেন্ট গাইড",
  popup_title_en: "Free Dental Care PDF Guides",
  popup_title_bn: "চিকিৎসা পরবর্তী ফ্রি PDF গাইড",
  popup_subtitle_en: "Get aftercare checklists for Root Canal, Implants & more — prepared by our doctors.",
  popup_subtitle_bn: "রুট ক্যানাল, ইমপ্লান্ট ও অন্যান্য চিকিৎসার পর কী মেনে চলবেন — ডাক্তারদের তৈরি ফ্রি চেকলিস্ট।",
  popup_cta_en: "Get Free Guides",
  popup_cta_bn: "ফ্রি গাইড নিন",
  form_title_en: "Unlock Free Dental Care Guides",
  form_title_bn: "ফ্রি ডেন্টাল কেয়ার গাইড আনলক করুন",
  form_subtitle_en: "Share your details once to get instant access to preview and download all doctor-prepared PDF guides for 7 days.",
  form_subtitle_bn: "একবার তথ্য দিলেই ৭ দিনের জন্য আমাদের ডাক্তারদের তৈরি সব PDF গাইড প্রিভিউ ও ডাউনলোড করতে পারবেন।",
  library_title_en: "Your Free Dental Care Guides",
  library_title_bn: "আপনার ফ্রি ডেন্টাল কেয়ার গাইডসমূহ",
  library_subtitle_en: "Preview or download any aftercare checklist prepared by One Smile Dental Lounge.",
  library_subtitle_bn: "ওয়ান স্মাইল ডেন্টাল লাউঞ্জের তৈরি যেকোনো আফটারকেয়ার গাইড প্রিভিউ বা ডাউনলোড করুন।",
};

function toWhatsAppLink(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("880")) return `https://wa.me/${digits}`;
  if (digits.startsWith("0")) return `https://wa.me/88${digits}`;
  return `https://wa.me/${digits}`;
}

export default function AdminGuidesPage() {
  const [tab, setTab] = useState<TabKey>("guides");

  // Guides state
  const [guides, setGuides] = useState<DbFreebieGuide[]>([]);
  const [loadingGuides, setLoadingGuides] = useState(true);
  const [editingGuide, setEditingGuide] = useState<Partial<DbFreebieGuide> | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [savingGuide, setSavingGuide] = useState(false);
  const [guideError, setGuideError] = useState("");
  const [guideNotice, setGuideNotice] = useState("");
  const [previewGuide, setPreviewGuide] = useState<DbFreebieGuide | null>(null);

  // Leads state
  const [leads, setLeads] = useState<DbFreebieLead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [leadSearch, setLeadSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("all");

  // Settings state
  const [settings, setSettings] = useState<DbFreebieSettings>(EMPTY_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState("");
  const [settingsError, setSettingsError] = useState("");

  const loadAll = async () => {
    setLoadingGuides(true);
    setLoadingLeads(true);
    try {
      const [gRes, lRes, sRes] = await Promise.all([
        fetch("/api/admin/guides"),
        fetch("/api/admin/guides/leads"),
        fetch("/api/admin/guides/settings"),
      ]);
      const [gData, lData, sData] = await Promise.all([gRes.json(), lRes.json(), sRes.json()]);
      if (gData.guides) setGuides(gData.guides);
      if (lData.leads) setLeads(lData.leads);
      if (sData.settings) setSettings({ ...EMPTY_SETTINGS, ...sData.settings });
    } catch (e) {
      console.error("Failed loading guides admin data:", e);
    } finally {
      setLoadingGuides(false);
      setLoadingLeads(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const flashNotice = (msg: string) => {
    setGuideNotice(msg);
    setTimeout(() => setGuideNotice(""), 3500);
  };

  // --- Guide CRUD ---
  const handleStartAdd = () => {
    setEditingGuide({
      title_en: "",
      title_bn: "",
      description_en: "",
      description_bn: "",
      category: "root-canal",
      storage_path: "",
      original_filename: "",
      file_size_bytes: 0,
      page_count: null,
      order_index: guides.length + 1,
      is_active: true,
    });
    setGuideError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStartEdit = (guide: DbFreebieGuide) => {
    setEditingGuide({ ...guide });
    setGuideError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePdfUpload = async (file: File) => {
    setGuideError("");
    setUploadingPdf(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/guides/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setGuideError(data.error || "PDF upload failed.");
        return;
      }
      setEditingGuide((prev) => ({
        ...prev,
        storage_path: data.storage_path,
        original_filename: data.original_filename,
        file_size_bytes: data.file_size_bytes,
        page_count: data.page_count ?? null,
      }));
    } catch {
      setGuideError("Network error while uploading PDF.");
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSaveGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGuide) return;
    setGuideError("");

    if (!editingGuide.title_en?.trim()) {
      setGuideError("English title is required.");
      return;
    }
    if (!editingGuide.storage_path?.trim()) {
      setGuideError("Please upload a PDF file before saving.");
      return;
    }

    setSavingGuide(true);
    try {
      const res = await fetch("/api/admin/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingGuide.id,
          title_en: editingGuide.title_en.trim(),
          title_bn: (editingGuide.title_bn || "").trim(),
          description_en: (editingGuide.description_en || "").trim(),
          description_bn: (editingGuide.description_bn || "").trim(),
          category: editingGuide.category || "general",
          storage_path: editingGuide.storage_path,
          original_filename: editingGuide.original_filename || "guide.pdf",
          file_size_bytes: Number(editingGuide.file_size_bytes) || 0,
          page_count: editingGuide.page_count ? Number(editingGuide.page_count) : null,
          order_index: Number(editingGuide.order_index) || 0,
          is_active: editingGuide.is_active !== false,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setGuideError(data.error || "Failed to save guide.");
        return;
      }
      setEditingGuide(null);
      flashNotice(editingGuide.id ? "Guide updated successfully." : "New PDF guide published.");
      await loadAll();
    } catch {
      setGuideError("Network error while saving guide.");
    } finally {
      setSavingGuide(false);
    }
  };

  const handleToggleActive = async (guide: DbFreebieGuide) => {
    try {
      const res = await fetch("/api/admin/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: guide.id,
          title_en: guide.title_en,
          title_bn: guide.title_bn || "",
          description_en: guide.description_en || "",
          description_bn: guide.description_bn || "",
          category: guide.category || "general",
          storage_path: guide.storage_path,
          original_filename: guide.original_filename || "guide.pdf",
          file_size_bytes: guide.file_size_bytes || 0,
          page_count: guide.page_count ?? null,
          order_index: guide.order_index || 0,
          is_active: !guide.is_active,
        }),
      });
      if (res.ok) {
        setGuides((prev) =>
          prev.map((g) => (g.id === guide.id ? { ...g, is_active: !guide.is_active } : g))
        );
      }
    } catch (e) {
      console.error("Toggle active error:", e);
    }
  };

  const handleDeleteGuide = async (guide: DbFreebieGuide) => {
    if (!guide.id) return;
    if (!window.confirm(`Delete "${guide.title_en}" and its PDF file? This cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/guides?id=${encodeURIComponent(guide.id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setGuides((prev) => prev.filter((g) => g.id !== guide.id));
        flashNotice("Guide deleted.");
      }
    } catch (e) {
      console.error("Delete guide error:", e);
    }
  };

  // --- Leads CRUD ---
  const handleDeleteLead = async (lead: DbFreebieLead) => {
    if (!lead.id) return;
    if (!window.confirm(`Delete lead for "${lead.name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/guides/leads?id=${encodeURIComponent(lead.id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== lead.id));
      }
    } catch (e) {
      console.error("Delete lead error:", e);
    }
  };

  // --- Settings Save ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError("");
    setSettingsMessage("");
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/guides/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          scroll_trigger_percent: Number(settings.scroll_trigger_percent) || 22,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setSettingsError(data.error || "Failed to save settings.");
        return;
      }
      if (data.settings) setSettings({ ...EMPTY_SETTINGS, ...data.settings });
      setSettingsMessage("Popup and page settings saved!");
      setTimeout(() => setSettingsMessage(""), 3500);
    } catch {
      setSettingsError("Network error while saving settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredLeads = leads.filter((l) => {
    const matchesSearch =
      l.name.toLowerCase().includes(leadSearch.toLowerCase()) ||
      l.phone.includes(leadSearch) ||
      (l.email || "").toLowerCase().includes(leadSearch.toLowerCase());
    const matchesGender =
      genderFilter === "all" ||
      (genderFilter === "unspecified" ? !l.gender : l.gender === genderFilter);
    return matchesSearch && matchesGender;
  });

  const totalDownloads = guides.reduce((sum, g) => sum + (Number(g.download_count) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--plum-700)] sm:text-3xl">
            Free Guides & Lead Magnet
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-60)]">
            Upload aftercare PDF guides, view collected patient leads, and control the home page slide-in popup.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/free-guides/library"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink)]/15 bg-white px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--cream)]"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Preview Library
          </a>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink)]/15 bg-white px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--cream)]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingGuides ? "animate-spin" : ""}`} /> Refresh
          </button>
          {tab === "guides" && (
            <button
              type="button"
              onClick={handleStartAdd}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--green-500)] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[var(--green-700)]"
            >
              <Plus className="h-4 w-4" /> Upload PDF Guide
            </button>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-60)]">Published Guides</p>
          <p className="mt-1 text-3xl font-bold text-[var(--plum-700)]">
            {guides.filter((g) => g.is_active).length}{" "}
            <span className="text-sm font-normal text-[var(--ink-60)]">/ {guides.length} total</span>
          </p>
        </div>
        <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-60)]">Leads Collected</p>
          <p className="mt-1 text-3xl font-bold text-[var(--green-700)]">{leads.length}</p>
        </div>
        <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-60)]">Total PDF Downloads</p>
          <p className="mt-1 text-3xl font-bold text-[var(--ink)]">{totalDownloads}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-3xl border border-[var(--ink)]/10 bg-white p-2 shadow-sm">
        {[
          { key: "guides" as TabKey, label: `PDF Guides (${guides.length})`, icon: FileText },
          { key: "leads" as TabKey, label: `Leads Collected (${leads.length})`, icon: Users },
          { key: "settings" as TabKey, label: "Popup & Text Settings", icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-[var(--plum-700)] text-white shadow-sm"
                  : "text-[var(--ink-60)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PDF GUIDES */}
      {tab === "guides" && (
        <div className="space-y-6">
          {guideNotice && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {guideNotice}
            </div>
          )}

          {/* Add / Edit Form */}
          {editingGuide && (
            <form
              onSubmit={handleSaveGuide}
              className="rounded-3xl border border-[var(--plum-700)]/20 bg-white p-6 shadow-md sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-4">
                <h2 className="font-display text-xl font-semibold text-[var(--plum-700)]">
                  {editingGuide.id ? "Edit PDF Guide" : "Add New PDF Guide"}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingGuide(null)}
                  className="rounded-full p-2 text-[var(--ink-60)] hover:bg-[var(--cream)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {guideError && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {guideError}
                </div>
              )}

              {/* PDF Upload Box */}
              <div className="rounded-2xl border-2 border-dashed border-[var(--plum-700)]/25 bg-[var(--cream)]/60 p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[var(--plum-700)] shadow-sm">
                      <UploadCloud className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--ink)]">
                        {editingGuide.original_filename
                          ? `Uploaded: ${editingGuide.original_filename}`
                          : "Upload PDF Document (Max 20 MB)"}
                      </p>
                      <p className="text-xs text-[var(--ink-60)]">
                        {editingGuide.storage_path
                          ? `${formatBytes(editingGuide.file_size_bytes || 0)}${
                              editingGuide.page_count ? ` · ~${editingGuide.page_count} pages` : ""
                            } · Stored securely in private bucket`
                          : "Only verified .pdf files are accepted."}
                      </p>
                    </div>
                  </div>

                  <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--plum-700)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--plum-600)]">
                    {uploadingPdf ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading...
                      </>
                    ) : (
                      <>
                        <UploadCloud className="h-3.5 w-3.5" />
                        {editingGuide.storage_path ? "Replace PDF" : "Select PDF"}
                      </>
                    )}
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      className="sr-only"
                      disabled={uploadingPdf}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handlePdfUpload(f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">
                    Title (English) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingGuide.title_en || ""}
                    onChange={(e) => setEditingGuide({ ...editingGuide, title_en: e.target.value })}
                    placeholder="e.g., After Root Canal Tips & Tricks"
                    className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-2.5 text-sm outline-none focus:border-[var(--green-500)] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">
                    Title (Bangla - Optional)
                  </label>
                  <input
                    type="text"
                    value={editingGuide.title_bn || ""}
                    onChange={(e) => setEditingGuide({ ...editingGuide, title_bn: e.target.value })}
                    placeholder="যেমন: রুট ক্যানালের পর যেসব নিয়ম মানবেন"
                    className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-2.5 text-sm outline-none focus:border-[var(--green-500)] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">
                    Short Description (English)
                  </label>
                  <textarea
                    rows={2}
                    value={editingGuide.description_en || ""}
                    onChange={(e) => setEditingGuide({ ...editingGuide, description_en: e.target.value })}
                    placeholder="Briefly explain what patients will learn from this PDF..."
                    className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-2.5 text-sm outline-none focus:border-[var(--green-500)] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">
                    Short Description (Bangla - Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={editingGuide.description_bn || ""}
                    onChange={(e) => setEditingGuide({ ...editingGuide, description_bn: e.target.value })}
                    placeholder="এই PDF-এ কী কী নির্দেশনা আছে সংক্ষেপে লিখুন..."
                    className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-2.5 text-sm outline-none focus:border-[var(--green-500)] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">Category</label>
                  <select
                    value={editingGuide.category || "general"}
                    onChange={(e) => setEditingGuide({ ...editingGuide, category: e.target.value })}
                    className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-2.5 text-sm outline-none focus:border-[var(--green-500)] focus:bg-white"
                  >
                    {GUIDE_CATEGORY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label_en}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">Display Order</label>
                    <input
                      type="number"
                      min={0}
                      value={editingGuide.order_index ?? 0}
                      onChange={(e) =>
                        setEditingGuide({ ...editingGuide, order_index: Number(e.target.value) })
                      }
                      className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-2.5 text-sm outline-none focus:border-[var(--green-500)] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">Page Count</label>
                    <input
                      type="number"
                      min={1}
                      value={editingGuide.page_count ?? ""}
                      onChange={(e) =>
                        setEditingGuide({
                          ...editingGuide,
                          page_count: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      placeholder="Auto"
                      className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-4 py-2.5 text-sm outline-none focus:border-[var(--green-500)] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--ink)]/10 pt-4">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={editingGuide.is_active !== false}
                    onChange={(e) => setEditingGuide({ ...editingGuide, is_active: e.target.checked })}
                    className="h-4 w-4 rounded accent-[var(--green-500)]"
                  />
                  Visible to unlocked patients (Active)
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingGuide(null)}
                    className="rounded-full border border-[var(--ink)]/15 px-5 py-2.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--cream)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingGuide || uploadingPdf}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--green-500)] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[var(--green-700)] disabled:opacity-60"
                  >
                    {savingGuide ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    {editingGuide.id ? "Save Changes" : "Publish Guide"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Guides List */}
          {loadingGuides ? (
            <div className="flex h-48 items-center justify-center rounded-3xl border border-[var(--ink)]/10 bg-white">
              <Loader2 className="h-6 w-6 animate-spin text-[var(--green-500)]" />
            </div>
          ) : guides.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--ink)]/20 bg-white p-12 text-center">
              <FileText className="mx-auto h-10 w-10 text-[var(--plum-700)]/40" />
              <h3 className="font-display mt-3 text-lg font-semibold text-[var(--plum-700)]">
                No PDF guides uploaded yet
              </h3>
              <p className="mt-1 text-sm text-[var(--ink-60)]">
                Click &ldquo;Upload PDF Guide&rdquo; to publish your first patient care handout.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {guides.map((guide) => (
                <div
                  key={guide.id}
                  className={`flex flex-col justify-between rounded-3xl border bg-white p-5 shadow-sm transition ${
                    guide.is_active ? "border-[var(--ink)]/10" : "border-amber-200 bg-amber-50/30"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--plum-100)] text-[var(--plum-700)]">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="inline-block rounded-full bg-[var(--green-100)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--green-700)]">
                            {getGuideCategoryLabel(guide.category, "en")}
                          </span>
                          <h3 className="mt-1 text-base font-bold text-[var(--plum-700)]">
                            {guide.title_en}
                          </h3>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(guide)}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          guide.is_active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {guide.is_active ? "Active" : "Hidden"}
                      </button>
                    </div>

                    {guide.title_bn && (
                      <p className="mt-2 text-xs font-medium text-[var(--ink-60)]">{guide.title_bn}</p>
                    )}
                    {guide.description_en && (
                      <p className="mt-2 text-xs leading-relaxed text-[var(--ink-60)] line-clamp-2">
                        {guide.description_en}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[var(--ink-60)]">
                      <span className="rounded-full bg-[var(--cream)] px-2.5 py-0.5">
                        {formatBytes(guide.file_size_bytes)}
                      </span>
                      {guide.page_count ? (
                        <span className="rounded-full bg-[var(--cream)] px-2.5 py-0.5">
                          {guide.page_count} pages
                        </span>
                      ) : null}
                      <span className="rounded-full bg-[var(--cream)] px-2.5 py-0.5 font-semibold text-[var(--plum-700)]">
                        {guide.download_count || 0} downloads
                      </span>
                      <span className="rounded-full bg-[var(--cream)] px-2.5 py-0.5">
                        Order #{guide.order_index}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--ink)]/10 pt-3">
                    <button
                      type="button"
                      onClick={() => setPreviewGuide(guide)}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--ink)]/15 px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--cream)]"
                    >
                      <Eye className="h-3.5 w-3.5" /> Preview
                    </button>
                    <a
                      href={`/api/guides/${guide.id}/file?mode=download`}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--ink)]/15 px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--cream)]"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </a>
                    <button
                      type="button"
                      onClick={() => handleStartEdit(guide)}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--plum-700)]/20 px-3 py-1.5 text-xs font-semibold text-[var(--plum-700)] hover:bg-[var(--plum-100)]"
                    >
                      <Edit2 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGuide(guide)}
                      className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: LEADS */}
      {tab === "leads" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[var(--ink)]/10 bg-white p-4 shadow-sm">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-60)]" />
              <input
                type="text"
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                placeholder="Search name, phone, email..."
                className="w-full rounded-2xl border border-[var(--ink)]/15 bg-white py-2 pl-10 pr-4 text-xs outline-none focus:border-[var(--green-500)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="rounded-full border border-[var(--ink)]/15 bg-white px-3.5 py-1.5 text-xs font-medium outline-none"
              >
                <option value="all">All Genders</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
                <option value="unspecified">Not specified</option>
              </select>

              <a
                href="/api/admin/guides/leads/export"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--plum-700)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--plum-600)]"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-[var(--ink)]/10 bg-white shadow-sm">
            {loadingLeads ? (
              <div className="flex h-48 items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--green-500)]" />
              </div>
            ) : filteredLeads.length === 0 ? (
              <div className="py-16 text-center text-sm text-[var(--ink-60)]">
                No guide leads found yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--ink)]/10 bg-[var(--cream)]/60 text-xs font-semibold uppercase text-[var(--ink-60)]">
                      <th className="px-5 py-3.5">Patient</th>
                      <th className="px-4 py-3.5">Phone</th>
                      <th className="px-4 py-3.5">Gender / Age</th>
                      <th className="px-4 py-3.5">Email</th>
                      <th className="px-4 py-3.5">Submitted</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ink)]/10">
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-[var(--cream)]/40">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[var(--ink)]">{lead.name}</p>
                          <span className="text-[10px] font-semibold uppercase text-[var(--ink-60)]">
                            {lead.lang === "bn" ? "Bangla" : "English"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <div className="flex items-center gap-2">
                            <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1 font-medium text-[var(--green-700)] hover:underline">
                              <Phone className="h-3 w-3" /> {lead.phone}
                            </a>
                            <a
                              href={toWhatsAppLink(lead.phone)}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Message on WhatsApp"
                              className="rounded-full bg-emerald-50 p-1 text-emerald-700 hover:bg-emerald-100"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[var(--ink-60)] capitalize">
                          {lead.gender ? lead.gender.replace(/_/g, " ") : "—"}
                          {lead.age ? ` · ${lead.age} yrs` : ""}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[var(--ink-60)]">
                          {lead.email ? (
                            <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1 hover:underline">
                              <Mail className="h-3 w-3" /> {lead.email}
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[var(--ink-60)]">
                          {lead.created_at
                            ? new Date(lead.created_at).toLocaleString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "—"}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead)}
                            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: POPUP & TEXT SETTINGS */}
      {tab === "settings" && (
        <form onSubmit={handleSaveSettings} className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--ink)]/10 pb-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--plum-700)]">
                  Popup Behavior & Content
                </h2>
                <p className="text-xs text-[var(--ink-60)]">
                  Control when and how the right-side popup appears on the home page.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--ink)]/15 bg-[var(--cream)] px-4 py-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={settings.is_popup_enabled}
                    onChange={(e) => setSettings({ ...settings, is_popup_enabled: e.target.checked })}
                    className="h-4 w-4 accent-[var(--green-500)]"
                  />
                  {settings.is_popup_enabled ? "Auto Popup On" : "Auto Popup Off"}
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--ink)]/15 bg-[var(--cream)] px-4 py-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={settings.is_mini_button_enabled !== false}
                    onChange={(e) =>
                      setSettings({ ...settings, is_mini_button_enabled: e.target.checked })
                    }
                    className="h-4 w-4 accent-[var(--plum-700)]"
                  />
                  {settings.is_mini_button_enabled !== false ? "Mini Gift Button On" : "Mini Gift Button Off"}
                </label>
              </div>
            </div>

            {settingsMessage && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                {settingsMessage}
              </div>
            )}
            {settingsError && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {settingsError}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--ink)]">
                Scroll Trigger (% of page height after hero): {settings.scroll_trigger_percent}%
              </label>
              <input
                type="range"
                min={5}
                max={90}
                value={settings.scroll_trigger_percent}
                onChange={(e) =>
                  setSettings({ ...settings, scroll_trigger_percent: Number(e.target.value) })
                }
                className="w-full accent-[var(--green-500)]"
              />
            </div>

            {/* Popup Copy */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Popup Badge (EN)</label>
                <input
                  type="text"
                  value={settings.popup_badge_en}
                  onChange={(e) => setSettings({ ...settings, popup_badge_en: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Popup Badge (BN)</label>
                <input
                  type="text"
                  value={settings.popup_badge_bn}
                  onChange={(e) => setSettings({ ...settings, popup_badge_bn: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Popup Title (EN)</label>
                <input
                  type="text"
                  value={settings.popup_title_en}
                  onChange={(e) => setSettings({ ...settings, popup_title_en: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Popup Title (BN)</label>
                <input
                  type="text"
                  value={settings.popup_title_bn}
                  onChange={(e) => setSettings({ ...settings, popup_title_bn: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Popup Subtitle (EN)</label>
                <textarea
                  rows={2}
                  value={settings.popup_subtitle_en}
                  onChange={(e) => setSettings({ ...settings, popup_subtitle_en: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Popup Subtitle (BN)</label>
                <textarea
                  rows={2}
                  value={settings.popup_subtitle_bn}
                  onChange={(e) => setSettings({ ...settings, popup_subtitle_bn: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Popup Button Text (EN)</label>
                <input
                  type="text"
                  value={settings.popup_cta_en}
                  onChange={(e) => setSettings({ ...settings, popup_cta_en: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Popup Button Text (BN)</label>
                <input
                  type="text"
                  value={settings.popup_cta_bn}
                  onChange={(e) => setSettings({ ...settings, popup_cta_bn: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            {/* Lead Form & Library Headings */}
            <div className="border-t border-[var(--ink)]/10 pt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Lead Form Title (EN)</label>
                <input
                  type="text"
                  value={settings.form_title_en}
                  onChange={(e) => setSettings({ ...settings, form_title_en: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Lead Form Title (BN)</label>
                <input
                  type="text"
                  value={settings.form_title_bn}
                  onChange={(e) => setSettings({ ...settings, form_title_bn: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Lead Form Subtitle (EN)</label>
                <textarea
                  rows={2}
                  value={settings.form_subtitle_en}
                  onChange={(e) => setSettings({ ...settings, form_subtitle_en: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Lead Form Subtitle (BN)</label>
                <textarea
                  rows={2}
                  value={settings.form_subtitle_bn}
                  onChange={(e) => setSettings({ ...settings, form_subtitle_bn: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Library Page Title (EN)</label>
                <input
                  type="text"
                  value={settings.library_title_en}
                  onChange={(e) => setSettings({ ...settings, library_title_en: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Library Page Title (BN)</label>
                <input
                  type="text"
                  value={settings.library_title_bn}
                  onChange={(e) => setSettings({ ...settings, library_title_bn: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Library Subtitle (EN)</label>
                <textarea
                  rows={2}
                  value={settings.library_subtitle_en}
                  onChange={(e) => setSettings({ ...settings, library_subtitle_en: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Library Subtitle (BN)</label>
                <textarea
                  rows={2}
                  value={settings.library_subtitle_bn}
                  onChange={(e) => setSettings({ ...settings, library_subtitle_bn: e.target.value })}
                  className="w-full rounded-2xl border border-[var(--ink)]/15 bg-[var(--ivory)] px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--green-500)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--green-700)] disabled:opacity-60"
              >
                {savingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Settings
              </button>
            </div>
          </div>

          {/* Live Popup Preview Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-6 rounded-3xl border border-[var(--ink)]/10 bg-[var(--cream)] p-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--ink-60)]">
                Live Popup Preview (English)
              </p>
              <div className="relative overflow-hidden rounded-3xl border border-[var(--plum-700)]/15 bg-white p-5 shadow-lg">
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[var(--plum-700)] via-[var(--plum-600)] to-[var(--green-500)]" />
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--plum-100)] text-[var(--plum-700)]">
                    <Gift className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--green-100)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--green-700)]">
                      {settings.popup_badge_en || "Free Patient Gift"}
                    </span>
                    <h4 className="font-display mt-1.5 text-base font-semibold text-[var(--plum-700)]">
                      {settings.popup_title_en || "Free Dental Care PDF Guides"}
                    </h4>
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-[var(--ink-60)]">
                  {settings.popup_subtitle_en || "Get aftercare checklists prepared by our doctors."}
                </p>
                <div className="mt-4 rounded-full bg-[var(--green-500)] px-4 py-2 text-center text-xs font-semibold text-white">
                  {settings.popup_cta_en || "Get Free Guides"} →
                </div>
              </div>
              <p className="mt-3 text-[11px] text-[var(--ink-60)]">
                Appears from the bottom-right corner on the Home page after hero scroll ({settings.scroll_trigger_percent}%). Once dismissed (or after lead unlock), the compact floating gift pill stays accessible when enabled.
              </p>

              <div className="mt-5 border-t border-[var(--ink)]/10 pt-4">
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-60)]">
                  Minimized Floating Gift Pill
                </p>
                <div className="flex justify-end">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border border-[var(--plum-700)]/15 bg-white px-4 py-2 text-xs font-semibold text-[var(--plum-700)] shadow-md ${
                      settings.is_mini_button_enabled === false ? "opacity-40 line-through" : ""
                    }`}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--plum-700)] text-white">
                      <Gift className="h-3 w-3" />
                    </span>
                    Free Guides
                  </span>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Admin PDF Preview Modal */}
      {previewGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setPreviewGuide(null)}
        >
          <div
            className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--ink)]/10 bg-[var(--cream)] px-5 py-3.5">
              <h3 className="truncate font-display text-base font-semibold text-[var(--plum-700)]">
                {previewGuide.title_en}
              </h3>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/guides/${previewGuide.id}/file?mode=download`}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--green-500)] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewGuide(null)}
                  className="rounded-full p-1.5 text-[var(--ink-60)] hover:bg-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-neutral-100">
              <iframe
                src={`/api/guides/${previewGuide.id}/file?mode=preview#toolbar=1`}
                title={previewGuide.title_en}
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
