"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  X,
  Star,
  Loader2,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Save,
  RotateCcw,
  ExternalLink,
  PanelRightOpen,
} from "lucide-react";
import type { DbDoctor, DoctorTrainingItem } from "@/lib/data/db";
import AdminMediaPicker from "@/components/admin/AdminMediaPicker";
import { tr } from "@/lib/copy";

type StoryDraft = {
  story_eyebrow_en: string;
  story_eyebrow_bn: string;
  story_heading_en: string;
  story_heading_bn: string;
  story_body_en: string;
  story_body_bn: string;
  story_photo_url: string;
  bio_en: string;
  bio_bn: string;
  story_training: DoctorTrainingItem[];
};

type ModalDraft = {
  creds: string;
  bio_en: string;
  bio_bn: string;
  modal_photo_url: string;
};

function makeStoryDraft(doc?: DbDoctor | null): StoryDraft {
  return {
    story_eyebrow_en: doc?.story_eyebrow_en || "",
    story_eyebrow_bn: doc?.story_eyebrow_bn || "",
    story_heading_en: doc?.story_heading_en || "",
    story_heading_bn: doc?.story_heading_bn || "",
    story_body_en: doc?.story_body_en || "",
    story_body_bn: doc?.story_body_bn || "",
    story_photo_url: doc?.story_photo_url || "",
    bio_en: doc?.bio_en || "",
    bio_bn: doc?.bio_bn || "",
    story_training: Array.isArray(doc?.story_training) ? doc!.story_training! : [],
  };
}

function makeModalDraft(doc?: DbDoctor | null): ModalDraft {
  return {
    creds: doc?.creds || "",
    bio_en: doc?.bio_en || "",
    bio_bn: doc?.bio_bn || "",
    modal_photo_url: doc?.modal_photo_url || "",
  };
}

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState<DbDoctor[]>([]);
  const [loading, setLoading] = useState(true);

  // Top Doctor Add/Edit form state
  const [editingDoctor, setEditingDoctor] = useState<Partial<DbDoctor> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Section 2: Our Story (Lead Dentist) state
  const [storyDraft, setStoryDraft] = useState<StoryDraft>(makeStoryDraft(null));
  const [savingStory, setSavingStory] = useState(false);
  const [storyMsg, setStoryMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Section 3: Specialist Popup Modal Content (Other Doctors) state
  const [selectedModalSlug, setSelectedModalSlug] = useState<string>("");
  const [modalDraft, setModalDraft] = useState<ModalDraft>(makeModalDraft(null));
  const [savingModal, setSavingModal] = useState(false);
  const [modalMsg, setModalMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const leadDoctor = doctors.find((d) => d.is_lead) || doctors[0] || null;
  const otherDoctors = doctors.filter((d) => !d.is_lead);
  const activeModalDoctor =
    otherDoctors.find((d) => d.slug === selectedModalSlug) || otherDoctors[0] || null;

  const fetchDoctors = async () => {
    try {
      const res = await fetch("/api/admin/doctors");
      const data = await res.json();
      if (data.doctors) {
        const list: DbDoctor[] = data.doctors;
        setDoctors(list);

        const lead = list.find((d) => d.is_lead) || list[0] || null;
        setStoryDraft(makeStoryDraft(lead));

        const nonLeads = list.filter((d) => !d.is_lead);
        const currentModalDoc =
          nonLeads.find((d) => d.slug === selectedModalSlug) || nonLeads[0] || null;
        if (currentModalDoc) {
          setSelectedModalSlug(currentModalDoc.slug);
          setModalDraft(makeModalDraft(currentModalDoc));
        }
      }
    } catch (e) {
      console.error("Error fetching doctors:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleSelectModalDoctor = (doc: DbDoctor) => {
    setSelectedModalSlug(doc.slug);
    setModalDraft(makeModalDraft(doc));
    setModalMsg(null);
  };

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
      modal_photo_url: "",
      story_eyebrow_en: "",
      story_eyebrow_bn: "",
      story_heading_en: "",
      story_heading_bn: "",
      story_body_en: "",
      story_body_bn: "",
      story_photo_url: "",
      story_training: [],
      is_lead: false,
      order_index: doctors.length + 1,
      is_active: true,
    });
    setError("");
  };

  const handleStartEdit = (doc: DbDoctor) => {
    setEditingDoctor({ ...doc });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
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

  const saveDoctorPayload = async (payload: Partial<DbDoctor>) => {
    const res = await fetch("/api/admin/doctors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to save doctor.");
    }
    return data.doctor as DbDoctor;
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

      await saveDoctorPayload({
        ...editingDoctor,
        slug,
        initials: editingDoctor.initials || "DR",
        role_en: editingDoctor.role_en || "Dental Surgeon",
        role_bn: editingDoctor.role_bn || "দন্ত চিকিৎসক",
        is_lead: Boolean(editingDoctor.is_lead),
        order_index: editingDoctor.order_index ?? doctors.length + 1,
        is_active: editingDoctor.is_active !== false,
      });

      setEditingDoctor(null);
      await fetchDoctors();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to communicate with server.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (idOrSlug: string) => {
    if (!confirm("Are you sure you want to delete this doctor?")) return;
    try {
      await fetch(`/api/admin/doctors?id=${idOrSlug}`, { method: "DELETE" });
      await fetchDoctors();
    } catch (e) {
      console.error("Delete failed:", e);
    }
  };

  // --- Section 2: Our Story (Lead Dentist) Handlers ---
  const handleSaveStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadDoctor) return;

    setSavingStory(true);
    setStoryMsg(null);
    try {
      await saveDoctorPayload({
        ...leadDoctor,
        ...storyDraft,
      });
      await fetchDoctors();
      setStoryMsg({
        type: "ok",
        text: "Our Story page content & Dr. Ruhan chamber photo saved successfully!",
      });
    } catch (err) {
      setStoryMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save Our Story content.",
      });
    } finally {
      setSavingStory(false);
    }
  };

  const handleClearStory = async () => {
    if (!leadDoctor) return;
    if (
      !confirm(
        "Clear all custom Our Story content and chamber photo? (Dr. Ruhan's profile will remain intact.)"
      )
    ) {
      return;
    }

    setSavingStory(true);
    setStoryMsg(null);
    try {
      const cleared: StoryDraft = {
        story_eyebrow_en: "",
        story_eyebrow_bn: "",
        story_heading_en: "",
        story_heading_bn: "",
        story_body_en: "",
        story_body_bn: "",
        story_photo_url: "",
        bio_en: storyDraft.bio_en,
        bio_bn: storyDraft.bio_bn,
        story_training: [],
      };
      await saveDoctorPayload({
        ...leadDoctor,
        ...cleared,
      });
      setStoryDraft(cleared);
      await fetchDoctors();
      setStoryMsg({
        type: "ok",
        text: "Our Story custom content and photo cleared.",
      });
    } catch (err) {
      setStoryMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to clear Our Story content.",
      });
    } finally {
      setSavingStory(false);
    }
  };

  const handleLoadDefaultTraining = () => {
    const enList = tr("en").story.training;
    const bnList = tr("bn").story.training;
    setStoryDraft((prev) => ({
      ...prev,
      story_training: enList.map(([title_en, place_en], i) => ({
        title_en,
        place_en,
        title_bn: bnList[i]?.[0] || title_en,
        place_bn: bnList[i]?.[1] || place_en,
      })),
    }));
  };

  // --- Section 3: Specialist Popup Modal Content Handlers ---
  const handleSaveModalContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalDoctor) return;

    setSavingModal(true);
    setModalMsg(null);
    try {
      await saveDoctorPayload({
        ...activeModalDoctor,
        creds: modalDraft.creds.trim() || activeModalDoctor.creds,
        bio_en: modalDraft.bio_en,
        bio_bn: modalDraft.bio_bn,
        modal_photo_url: modalDraft.modal_photo_url,
      });
      await fetchDoctors();
      setModalMsg({
        type: "ok",
        text: `Popup modal details & chamber photo saved for ${activeModalDoctor.name}!`,
      });
    } catch (err) {
      setModalMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save specialist modal content.",
      });
    } finally {
      setSavingModal(false);
    }
  };

  const handleClearModalContent = async () => {
    if (!activeModalDoctor) return;
    if (
      !confirm(
        `Clear the popup modal brief and chamber equipment photo for ${activeModalDoctor.name}?`
      )
    ) {
      return;
    }

    setSavingModal(true);
    setModalMsg(null);
    try {
      await saveDoctorPayload({
        ...activeModalDoctor,
        bio_en: "",
        bio_bn: "",
        modal_photo_url: "",
      });
      setModalDraft((prev) => ({ ...prev, bio_en: "", bio_bn: "", modal_photo_url: "" }));
      await fetchDoctors();
      setModalMsg({
        type: "ok",
        text: `Cleared popup modal content for ${activeModalDoctor.name}.`,
      });
    } catch (err) {
      setModalMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to clear modal content.",
      });
    } finally {
      setSavingModal(false);
    }
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--plum-700)] sm:text-3xl">
            Doctors & Dental Specialists
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-60)]">
            Manage dental surgeon profiles, degrees, Dr. Ruhan&apos;s Our Story page, and specialist popup modal details.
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
              label="Doctor Portrait Photo (Circle avatar on Home & Doctors list)"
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

            {/* Inline Section below Profile fields: Story Page (Lead) OR Modal Details (Other Doctors) */}
            <div className="rounded-2xl border border-[var(--plum-600)]/20 bg-[var(--cream)]/60 p-5 space-y-4">
              {editingDoctor.is_lead ? (
                <>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-[var(--plum-700)]" />
                      <h3 className="text-sm font-bold text-[var(--plum-700)]">
                        Our Story Page Content (/our-story — Lead Dentist)
                      </h3>
                    </div>
                  </div>

                  <AdminMediaPicker
                    label="Chamber / Equipment Full Photo (Left side of /our-story)"
                    folder="doctors"
                    allowClear
                    value={editingDoctor.story_photo_url || ""}
                    onChange={(url) => setEditingDoctor({ ...editingDoctor, story_photo_url: url })}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                        Story Heading (English)
                      </label>
                      <input
                        type="text"
                        value={editingDoctor.story_heading_en || ""}
                        onChange={(e) =>
                          setEditingDoctor({ ...editingDoctor, story_heading_en: e.target.value })
                        }
                        placeholder="Uttara's first microscope dental lounge, since 2015."
                        className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                        Story Heading (Bangla)
                      </label>
                      <input
                        type="text"
                        value={editingDoctor.story_heading_bn || ""}
                        onChange={(e) =>
                          setEditingDoctor({ ...editingDoctor, story_heading_bn: e.target.value })
                        }
                        placeholder="উত্তরার প্রথম মাইক্রোস্কোপ ডেন্টাল লাউঞ্জ, ২০১৫ থেকে।"
                        className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                        Founding Story & About Dr. Ruhan (English)
                      </label>
                      <textarea
                        rows={4}
                        value={editingDoctor.story_body_en || ""}
                        onChange={(e) =>
                          setEditingDoctor({ ...editingDoctor, story_body_en: e.target.value })
                        }
                        placeholder="Why Dr. Ruhan started One Smile, the first chamber, microscope dentistry..."
                        className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                        Founding Story & About Dr. Ruhan (Bangla)
                      </label>
                      <textarea
                        rows={4}
                        value={editingDoctor.story_body_bn || ""}
                        onChange={(e) =>
                          setEditingDoctor({ ...editingDoctor, story_body_bn: e.target.value })
                        }
                        placeholder="ডা. রুহান কেন ওয়ান স্মাইল শুরু করলেন, প্রথম চেম্বারের গল্প..."
                        className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                        Journey Short Bio (English)
                      </label>
                      <textarea
                        rows={2}
                        value={editingDoctor.bio_en || ""}
                        onChange={(e) =>
                          setEditingDoctor({ ...editingDoctor, bio_en: e.target.value })
                        }
                        className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                        Journey Short Bio (Bangla)
                      </label>
                      <textarea
                        rows={2}
                        value={editingDoctor.bio_bn || ""}
                        onChange={(e) =>
                          setEditingDoctor({ ...editingDoctor, bio_bn: e.target.value })
                        }
                        className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <PanelRightOpen className="h-4 w-4 text-[var(--plum-700)]" />
                    <h3 className="text-sm font-bold text-[var(--plum-700)]">
                      Popup Modal Details (Shown when clicking this specialist)
                    </h3>
                  </div>

                  <AdminMediaPicker
                    label="Large Chamber / Equipment Photo (Right side of popup modal)"
                    folder="doctors"
                    allowClear
                    value={editingDoctor.modal_photo_url || ""}
                    onChange={(url) => setEditingDoctor({ ...editingDoctor, modal_photo_url: url })}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                        Short Brief / Bio (Left side of modal — English)
                      </label>
                      <textarea
                        rows={3}
                        value={editingDoctor.bio_en || ""}
                        onChange={(e) => setEditingDoctor({ ...editingDoctor, bio_en: e.target.value })}
                        placeholder="Short details about the doctor, clinical expertise, and approach..."
                        className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                        Short Brief / Bio (Left side of modal — Bangla)
                      </label>
                      <textarea
                        rows={3}
                        value={editingDoctor.bio_bn || ""}
                        onChange={(e) => setEditingDoctor({ ...editingDoctor, bio_bn: e.target.value })}
                        placeholder="ডাক্তার সম্পর্কে সংক্ষিপ্ত বিবরণ ও অভিজ্ঞতা..."
                        className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </>
              )}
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

      {/* Doctors Grid (Existing Section) */}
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

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-[var(--ink-60)]">
                    Slug: /{d.slug}
                    {d.is_lead && d.story_photo_url ? " · Story photo ✓" : ""}
                    {!d.is_lead && d.modal_photo_url ? " · Chamber photo ✓" : ""}
                  </span>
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

      {/* ========================================================================
          SECTION 2 (BELOW DOCTORS): OUR STORY PAGE — DR. RUHAN DETAILS & PHOTO
         ======================================================================== */}
      {!loading && leadDoctor && (
        <section className="rounded-3xl border border-[var(--plum-600)]/20 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-3 border-b border-[var(--ink)]/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[var(--plum-700)]" />
                <h2 className="font-display text-xl font-bold text-[var(--plum-700)] sm:text-2xl">
                  Our Story Page Content ({leadDoctor.name})
                </h2>
              </div>
              <p className="mt-1 text-sm text-[var(--ink-60)]">
                Add, update, or remove Dr. Ruhan&apos;s founding story, training journey, and full chamber equipment photo shown on the left side of{" "}
                <a
                  href="/our-story"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--green-700)] hover:underline"
                >
                  /our-story <ExternalLink className="h-3 w-3" />
                </a>
                .
              </p>
            </div>
          </div>

          {storyMsg && (
            <div
              className={`mt-5 flex items-center gap-2 rounded-2xl border p-4 text-sm font-semibold ${
                storyMsg.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{storyMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleSaveStory} className="mt-6 space-y-6">
            {/* Full Chamber / Equipment Photo (Left Side of /our-story) */}
            <AdminMediaPicker
              label="Dr. Ruhan Full Chamber / Equipment Photo (Left side of /our-story)"
              folder="doctors"
              allowClear
              value={storyDraft.story_photo_url}
              onChange={(url) => setStoryDraft((prev) => ({ ...prev, story_photo_url: url }))}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                  Story Eyebrow (English)
                </label>
                <input
                  type="text"
                  value={storyDraft.story_eyebrow_en}
                  onChange={(e) =>
                    setStoryDraft((prev) => ({ ...prev, story_eyebrow_en: e.target.value }))
                  }
                  placeholder="THE STORY BEHIND ONE SMILE"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                  Story Eyebrow (Bangla)
                </label>
                <input
                  type="text"
                  value={storyDraft.story_eyebrow_bn}
                  onChange={(e) =>
                    setStoryDraft((prev) => ({ ...prev, story_eyebrow_bn: e.target.value }))
                  }
                  placeholder="ওয়ান স্মাইলের পেছনের গল্প"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                  Story Headline (English)
                </label>
                <input
                  type="text"
                  value={storyDraft.story_heading_en}
                  onChange={(e) =>
                    setStoryDraft((prev) => ({ ...prev, story_heading_en: e.target.value }))
                  }
                  placeholder="Uttara's first microscope dental lounge, since 2015."
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                  Story Headline (Bangla)
                </label>
                <input
                  type="text"
                  value={storyDraft.story_heading_bn}
                  onChange={(e) =>
                    setStoryDraft((prev) => ({ ...prev, story_heading_bn: e.target.value }))
                  }
                  placeholder="উত্তরার প্রথম মাইক্রোস্কোপ ডেন্টাল লাউঞ্জ, ২০১৫ থেকে।"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                  Founding Story & About Dr. Ruhan (English)
                </label>
                <textarea
                  rows={6}
                  value={storyDraft.story_body_en}
                  onChange={(e) =>
                    setStoryDraft((prev) => ({ ...prev, story_body_en: e.target.value }))
                  }
                  placeholder="Write Dr. Ruhan's founding story, why One Smile started, the move to microscope dentistry, and the cavity-free Bangladesh vision..."
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-3 text-sm leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                  Founding Story & About Dr. Ruhan (Bangla)
                </label>
                <textarea
                  rows={6}
                  value={storyDraft.story_body_bn}
                  onChange={(e) =>
                    setStoryDraft((prev) => ({ ...prev, story_body_bn: e.target.value }))
                  }
                  placeholder="ডা. রুহান কীভাবে ও কেন ওয়ান স্মাইল ডেন্টাল লাউঞ্জ শুরু করলেন, চেম্বারের গল্প বাংলায় লিখুন..."
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-3 text-sm leading-relaxed"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                  Dr. Ruhan Journey Bio (English)
                </label>
                <textarea
                  rows={3}
                  value={storyDraft.bio_en}
                  onChange={(e) => setStoryDraft((prev) => ({ ...prev, bio_en: e.target.value }))}
                  placeholder="Founder of One Smile Dental Lounge..."
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                  Dr. Ruhan Journey Bio (Bangla)
                </label>
                <textarea
                  rows={3}
                  value={storyDraft.bio_bn}
                  onChange={(e) => setStoryDraft((prev) => ({ ...prev, bio_bn: e.target.value }))}
                  placeholder="ওয়ান স্মাইল ডেন্টাল লাউঞ্জের প্রতিষ্ঠাতা..."
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            {/* Training Milestones */}
            <div className="rounded-2xl border border-[var(--ink)]/10 bg-[var(--cream)]/60 p-4 md:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[var(--ink)]">
                    International Training & Credentials Cards
                  </h3>
                  <p className="text-xs text-[var(--ink-60)]">
                    Leave empty to use built-in defaults, or customize cards shown under Dr. Ruhan&apos;s Journey.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {storyDraft.story_training.length === 0 && (
                    <button
                      type="button"
                      onClick={handleLoadDefaultTraining}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ink)]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--cream)]"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[var(--plum-600)]" /> Load Defaults
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setStoryDraft((prev) => ({
                        ...prev,
                        story_training: [
                          ...prev.story_training,
                          { title_en: "", title_bn: "", place_en: "", place_bn: "" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--plum-600)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--plum-700)]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Training Card
                  </button>
                </div>
              </div>

              {storyDraft.story_training.length > 0 && (
                <div className="space-y-3">
                  {storyDraft.story_training.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid gap-3 rounded-2xl border border-[var(--ink)]/10 bg-white p-3.5 sm:grid-cols-[1fr_1fr_1fr_1fr_auto] sm:items-center"
                    >
                      <input
                        type="text"
                        placeholder="Title (EN)"
                        value={item.title_en}
                        onChange={(e) => {
                          const next = [...storyDraft.story_training];
                          next[idx] = { ...next[idx], title_en: e.target.value };
                          setStoryDraft((prev) => ({ ...prev, story_training: next }));
                        }}
                        className="rounded-xl border border-[var(--ink)]/15 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Institution / Country (EN)"
                        value={item.place_en}
                        onChange={(e) => {
                          const next = [...storyDraft.story_training];
                          next[idx] = { ...next[idx], place_en: e.target.value };
                          setStoryDraft((prev) => ({ ...prev, story_training: next }));
                        }}
                        className="rounded-xl border border-[var(--ink)]/15 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Title (BN)"
                        value={item.title_bn || ""}
                        onChange={(e) => {
                          const next = [...storyDraft.story_training];
                          next[idx] = { ...next[idx], title_bn: e.target.value };
                          setStoryDraft((prev) => ({ ...prev, story_training: next }));
                        }}
                        className="rounded-xl border border-[var(--ink)]/15 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Institution / Country (BN)"
                        value={item.place_bn || ""}
                        onChange={(e) => {
                          const next = [...storyDraft.story_training];
                          next[idx] = { ...next[idx], place_bn: e.target.value };
                          setStoryDraft((prev) => ({ ...prev, story_training: next }));
                        }}
                        className="rounded-xl border border-[var(--ink)]/15 px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setStoryDraft((prev) => ({
                            ...prev,
                            story_training: prev.story_training.filter((_, i) => i !== idx),
                          }))
                        }
                        className="justify-self-end rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Remove card"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ink)]/10 pt-5">
              <button
                type="button"
                onClick={handleClearStory}
                disabled={savingStory}
                className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4" /> Delete / Clear Story Content
              </button>

              <button
                type="submit"
                disabled={savingStory}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--green-500)] px-7 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--green-700)] disabled:opacity-50"
              >
                {savingStory ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Our Story Content
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ========================================================================
          SECTION 3 (BELOW OUR STORY): SPECIALIST POPUP MODAL CONTENT (OTHER DOCTORS)
         ======================================================================== */}
      {!loading && otherDoctors.length > 0 && (
        <section className="rounded-3xl border border-[var(--ink)]/15 bg-white p-6 shadow-sm md:p-8">
          <div className="border-b border-[var(--ink)]/10 pb-5">
            <div className="flex items-center gap-2">
              <PanelRightOpen className="h-5 w-5 text-[var(--green-700)]" />
              <h2 className="font-display text-xl font-bold text-[var(--plum-700)] sm:text-2xl">
                Specialist Popup Modal Content (Other Doctors)
              </h2>
            </div>
            <p className="mt-1 text-sm text-[var(--ink-60)]">
              Manage the short brief (left side of popup modal) and large chamber equipment photo (right side of popup modal) shown when visitors click any specialist&apos;s photo or name.
            </p>
          </div>

          {/* Doctor Selector Pills */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            {otherDoctors.map((doc) => {
              const active = activeModalDoctor?.slug === doc.slug;
              return (
                <button
                  key={doc.slug}
                  type="button"
                  onClick={() => handleSelectModalDoctor(doc)}
                  className={`flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-[var(--plum-600)] bg-[var(--plum-600)] text-white shadow-sm"
                      : "border-[var(--ink)]/15 bg-[var(--cream)] text-[var(--ink)] hover:border-[var(--plum-600)]/50"
                  }`}
                >
                  <span>{doc.name}</span>
                  {doc.modal_photo_url && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        active ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      Photo ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {modalMsg && (
            <div
              className={`mt-5 flex items-center gap-2 rounded-2xl border p-4 text-sm font-semibold ${
                modalMsg.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{modalMsg.text}</span>
            </div>
          )}

          {activeModalDoctor && (
            <form onSubmit={handleSaveModalContent} className="mt-6 space-y-6">
              <div className="rounded-2xl bg-[var(--cream)]/70 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[var(--ink)]">{activeModalDoctor.name}</p>
                  <p className="text-xs text-[var(--green-700)]">{activeModalDoctor.role_en}</p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[var(--ink-60)] border border-[var(--ink)]/10">
                  Popup Modal Editor
                </span>
              </div>

              <AdminMediaPicker
                label={`Chamber / Equipment Photo for ${activeModalDoctor.name} (Right side of popup modal)`}
                folder="doctors"
                allowClear
                value={modalDraft.modal_photo_url}
                onChange={(url) => setModalDraft((prev) => ({ ...prev, modal_photo_url: url }))}
              />

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                  Degrees & Credentials (Left side of popup modal)
                </label>
                <input
                  type="text"
                  value={modalDraft.creds}
                  onChange={(e) => setModalDraft((prev) => ({ ...prev, creds: e.target.value }))}
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                    Short Brief / Details (Left side of modal — English)
                  </label>
                  <textarea
                    rows={4}
                    value={modalDraft.bio_en}
                    onChange={(e) => setModalDraft((prev) => ({ ...prev, bio_en: e.target.value }))}
                    placeholder="Short clinical background, focus areas, and patient care philosophy..."
                    className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-3 text-sm leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
                    Short Brief / Details (Left side of modal — Bangla)
                  </label>
                  <textarea
                    rows={4}
                    value={modalDraft.bio_bn}
                    onChange={(e) => setModalDraft((prev) => ({ ...prev, bio_bn: e.target.value }))}
                    placeholder="ডাক্তারের সংক্ষিপ্ত পরিচিতি ও বিশেষজ্ঞ ক্ষেত্র বাংলায় লিখুন..."
                    className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-3 text-sm leading-relaxed"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ink)]/10 pt-5">
                <button
                  type="button"
                  onClick={handleClearModalContent}
                  disabled={savingModal}
                  className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" /> Clear Modal Content
                </button>

                <button
                  type="submit"
                  disabled={savingModal}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--green-500)] px-7 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--green-700)] disabled:opacity-50"
                >
                  {savingModal ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save Specialist Modal Content
                </button>
              </div>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
