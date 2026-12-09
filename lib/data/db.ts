import { getSupabaseAdminClient, getSupabaseServerClient } from "../supabase/admin";
import { isSupabaseConfigured } from "../supabase/config";
import {
  PHONE,
  PHONE_2,
  PHONE_TEL,
  WHATSAPP,
  ADDRESS,
  ADDRESS_NOTE,
  HOURS,
  FACEBOOK,
  GOOGLE_REVIEWS,
  MAP_EMBED,
  MAP_LINK,
  SERVICES as STATIC_SERVICES,
} from "../site";
import { SERVICES_BN, DOCTOR_ROLES_BN } from "../copy";
import { DOCTORS as STATIC_DOCTORS, docSlug } from "../../components/doctors-data";
import { REVIEWS as STATIC_REVIEWS, RATING as STATIC_RATING } from "../reviews";
import { REELS as STATIC_REELS, REEL_TOPICS } from "../reels";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (val?: string | null): val is string => Boolean(val && UUID_RE.test(val));

// ==============================================================================
// TYPE DEFINITIONS
// ==============================================================================

export interface DbSiteSettings {
  id?: string;
  clinic_name: string;
  phone: string;
  phone_2: string;
  phone_tel: string;
  whatsapp: string;
  address: string;
  address_note: string;
  hours_en: string;
  hours_bn: string;
  facebook_url: string;
  google_reviews_url: string;
  map_embed: string;
  map_link: string;
  rating_score: number;
  rating_count: number;
}

export interface DbService {
  id?: string;
  slug: string;
  name_en: string;
  name_bn: string;
  short_en: string;
  short_bn: string;
  intro_en: string;
  intro_bn: string;
  img?: string;
  groups: { title?: string; items: { name: string; d: string }[] }[];
  order_index: number;
  is_active: boolean;
}

export interface DoctorTrainingItem {
  title_en: string;
  title_bn?: string;
  place_en: string;
  place_bn?: string;
}

export interface DbDoctor {
  id?: string;
  slug: string;
  name: string;
  initials: string;
  role_en: string;
  role_bn: string;
  creds: string;
  bio_en?: string;
  bio_bn?: string;
  photo_url?: string;
  modal_photo_url?: string;
  story_eyebrow_en?: string;
  story_eyebrow_bn?: string;
  story_heading_en?: string;
  story_heading_bn?: string;
  story_body_en?: string;
  story_body_bn?: string;
  story_photo_url?: string;
  story_training?: DoctorTrainingItem[];
  is_lead: boolean;
  order_index: number;
  is_active: boolean;
}

const DOC_META_RE = /\s*<!--ONS_DOC_META:([\s\S]*?)-->\s*$/;

interface DoctorExtraMeta {
  modal_photo_url?: string;
  story_eyebrow_en?: string;
  story_eyebrow_bn?: string;
  story_heading_en?: string;
  story_heading_bn?: string;
  story_body_en?: string;
  story_body_bn?: string;
  story_photo_url?: string;
  story_training?: DoctorTrainingItem[];
}

function decodeDoctorRow(row: any): DbDoctor {
  const rawBioEn = typeof row?.bio_en === "string" ? row.bio_en : "";
  let cleanBioEn = rawBioEn;
  let meta: DoctorExtraMeta = {};

  const match = rawBioEn.match(DOC_META_RE);
  if (match?.[1]) {
    cleanBioEn = rawBioEn.replace(DOC_META_RE, "").trimEnd();
    try {
      const parsed = JSON.parse(match[1]);
      if (parsed && typeof parsed === "object") meta = parsed;
    } catch {
      // Ignore malformed metadata marker and keep bio text intact
    }
  }

  return {
    ...row,
    bio_en: cleanBioEn,
    bio_bn: typeof row?.bio_bn === "string" ? row.bio_bn : "",
    photo_url: row?.photo_url || "",
    modal_photo_url: row?.modal_photo_url || meta.modal_photo_url || "",
    story_eyebrow_en: row?.story_eyebrow_en || meta.story_eyebrow_en || "",
    story_eyebrow_bn: row?.story_eyebrow_bn || meta.story_eyebrow_bn || "",
    story_heading_en: row?.story_heading_en || meta.story_heading_en || "",
    story_heading_bn: row?.story_heading_bn || meta.story_heading_bn || "",
    story_body_en: row?.story_body_en || meta.story_body_en || "",
    story_body_bn: row?.story_body_bn || meta.story_body_bn || "",
    story_photo_url: row?.story_photo_url || meta.story_photo_url || "",
    story_training: Array.isArray(row?.story_training)
      ? row.story_training
      : Array.isArray(meta.story_training)
        ? meta.story_training
        : [],
  };
}

function encodeDoctorPayload(doctor: DbDoctor) {
  const cleanBioEn = (doctor.bio_en || "").replace(DOC_META_RE, "").trimEnd();
  const meta: DoctorExtraMeta = {};

  if (doctor.modal_photo_url?.trim()) meta.modal_photo_url = doctor.modal_photo_url.trim();
  if (doctor.story_eyebrow_en?.trim()) meta.story_eyebrow_en = doctor.story_eyebrow_en.trim();
  if (doctor.story_eyebrow_bn?.trim()) meta.story_eyebrow_bn = doctor.story_eyebrow_bn.trim();
  if (doctor.story_heading_en?.trim()) meta.story_heading_en = doctor.story_heading_en.trim();
  if (doctor.story_heading_bn?.trim()) meta.story_heading_bn = doctor.story_heading_bn.trim();
  if (doctor.story_body_en?.trim()) meta.story_body_en = doctor.story_body_en.trim();
  if (doctor.story_body_bn?.trim()) meta.story_body_bn = doctor.story_body_bn.trim();
  if (doctor.story_photo_url?.trim()) meta.story_photo_url = doctor.story_photo_url.trim();
  if (doctor.story_training && doctor.story_training.length > 0) {
    meta.story_training = doctor.story_training.filter((t) => t.title_en.trim() && t.place_en.trim());
  }

  const hasMeta = Object.keys(meta).length > 0;
  const encodedBioEn = hasMeta
    ? `${cleanBioEn}${cleanBioEn ? "\n\n" : ""}<!--ONS_DOC_META:${JSON.stringify(meta)}-->`
    : cleanBioEn;

  return {
    slug: doctor.slug,
    name: doctor.name,
    initials: doctor.initials,
    role_en: doctor.role_en,
    role_bn: doctor.role_bn,
    creds: doctor.creds,
    bio_en: encodedBioEn,
    bio_bn: doctor.bio_bn || "",
    photo_url: doctor.photo_url || "",
    is_lead: Boolean(doctor.is_lead),
    order_index: doctor.order_index ?? 0,
    is_active: doctor.is_active !== false,
  };
}

export interface DbReview {
  id?: string;
  name: string;
  rating: number;
  text: string;
  link: string;
  when_date: string;
  is_featured: boolean;
  is_active: boolean;
  order_index: number;
}

export interface DbVideo {
  id?: string;
  platform: "facebook_reel" | "youtube";
  video_id: string;
  original_url: string;
  embed_url: string;
  views: string;
  topic: string;
  caption_en?: string;
  caption_bn?: string;
  is_featured: boolean;
  order_index: number;
  is_active: boolean;
}

export interface DbGalleryItem {
  id?: string;
  title_en?: string;
  title_bn?: string;
  image_url: string;
  category: "lounge" | "clinic" | "treatments" | "microscope" | "smile-makeover" | "equipment";
  caption_en?: string;
  caption_bn?: string;
  order_index: number;
  is_active: boolean;
}

export interface DbAppointment {
  id?: string;
  patient_name: string;
  phone: string;
  treatment?: string;
  preferred_date?: string;
  preferred_time?: string;
  preferred_doctor?: string;
  notes?: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  created_at?: string;
}

// ==============================================================================
// IN-MEMORY FALLBACK STORE (Pre-seeded with 100% of current site content)
// ==============================================================================

const fallbackSettings: DbSiteSettings = {
  clinic_name: "One Smile Dental Lounge",
  phone: PHONE,
  phone_2: PHONE_2,
  phone_tel: PHONE_TEL,
  whatsapp: WHATSAPP,
  address: ADDRESS,
  address_note: ADDRESS_NOTE,
  hours_en: HOURS,
  hours_bn: "সকাল ১০টা থেকে খোলা · শুক্রবার বন্ধ",
  facebook_url: FACEBOOK,
  google_reviews_url: GOOGLE_REVIEWS,
  map_embed: MAP_EMBED,
  map_link: MAP_LINK,
  rating_score: STATIC_RATING.score,
  rating_count: STATIC_RATING.count,
};

let memorySettings: DbSiteSettings = { ...fallbackSettings };

let memoryServices: DbService[] = STATIC_SERVICES.map((s, idx) => {
  const bn = SERVICES_BN[s.slug];
  return {
    id: `svc-${idx + 1}`,
    slug: s.slug,
    name_en: s.name,
    name_bn: bn?.name || s.name,
    short_en: s.short,
    short_bn: bn?.short || s.short,
    intro_en: s.intro,
    intro_bn: bn?.intro || s.intro,
    img: s.img,
    groups: s.groups,
    order_index: idx + 1,
    is_active: true,
  };
});

let memoryDoctors: DbDoctor[] = STATIC_DOCTORS.map((d, idx) => ({
  id: `doc-${idx + 1}`,
  slug: docSlug(d.name),
  name: d.name,
  initials: d.initials,
  role_en: d.role,
  role_bn: DOCTOR_ROLES_BN[idx] || d.role,
  creds: d.creds,
  is_lead: Boolean(d.lead),
  order_index: idx + 1,
  is_active: true,
}));

let memoryReviews: DbReview[] = STATIC_REVIEWS.map((r, idx) => ({
  id: `rev-${idx + 1}`,
  name: r.name,
  rating: 5,
  text: r.text,
  link: r.link,
  when_date: r.when,
  is_featured: idx < 6,
  is_active: true,
  order_index: idx + 1,
}));

let memoryVideos: DbVideo[] = STATIC_REELS.map((r, idx) => {
  const meta = REEL_TOPICS[r.id];
  return {
    id: `vid-${idx + 1}`,
    platform: "facebook_reel",
    video_id: r.id,
    original_url: r.url,
    embed_url: r.embed,
    views: r.views,
    topic: meta?.topic || "general",
    caption_en: "One Smile Dental Lounge",
    caption_bn: meta?.caption || "ওয়ান স্মাইল ডেন্টাল লাউঞ্জ",
    is_featured: idx < 10,
    order_index: idx + 1,
    is_active: true,
  };
});

let memoryGallery: DbGalleryItem[] = [
  { id: "gal-1", title_en: "Microscope Treatment Room", title_bn: "মাইক্রোস্কোপ চিকিৎসা কক্ষ", image_url: "/services/01_microscope.jpg", category: "microscope", order_index: 1, is_active: true },
  { id: "gal-2", title_en: "Midline Diastema Correction", title_bn: "ডায়াস্টেমা কারেকশন", image_url: "/services/02_diastema.jpg", category: "smile-makeover", order_index: 2, is_active: true },
  { id: "gal-3", title_en: "Dental Implant Suite", title_bn: "ডেন্টাল ইমপ্লান্ট", image_url: "/services/03_implant.jpg", category: "treatments", order_index: 3, is_active: true },
  { id: "gal-4", title_en: "Laser Teeth Whitening", title_bn: "লেজার টিথ হোয়াইটেনিং", image_url: "/services/04_whitening.jpg", category: "treatments", order_index: 4, is_active: true },
  { id: "gal-5", title_en: "Cosmetic Veneer Restoration", title_bn: "কসমেটিক ভিনিয়ার রিস্টোরেশন", image_url: "/services/05_cosmetic.jpg", category: "smile-makeover", order_index: 5, is_active: true },
  { id: "gal-6", title_en: "Full Mouth Planning", title_bn: "ফুল মাউথ ট্রিটমেন্ট প্ল্যানিং", image_url: "/services/06_fullmouth.jpg", category: "equipment", order_index: 6, is_active: true },
];

let memoryAppointments: DbAppointment[] = [];

// ==============================================================================
// 1. SITE SETTINGS
// ==============================================================================

export async function getDbSiteSettings(): Promise<DbSiteSettings> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseServerClient();
      if (supabase) {
        const { data, error } = await supabase.from("site_settings").select("*").limit(1).maybeSingle();
        if (!error && data) {
          return { ...memorySettings, ...data, rating_score: Number(data.rating_score) };
        }
      }
    } catch (e) {
      console.warn("Supabase fetch site_settings failed, falling back to memory:", e);
    }
  }
  return memorySettings;
}

export async function updateDbSiteSettings(settings: Partial<DbSiteSettings>): Promise<DbSiteSettings> {
  const { id: _id, ...cleanSettings } = settings;
  memorySettings = { ...memorySettings, ...cleanSettings };
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { data: existing, error: fetchErr } = await supabase
        .from("site_settings")
        .select("id")
        .limit(1)
        .maybeSingle();
      if (fetchErr) throw new Error(fetchErr.message);

      if (existing?.id) {
        const { data, error } = await supabase
          .from("site_settings")
          .update(cleanSettings)
          .eq("id", existing.id)
          .select()
          .single();
        if (error) throw new Error(error.message);
        if (data) return { ...memorySettings, ...data, rating_score: Number(data.rating_score) };
      } else {
        const { id: _memId, ...insertPayload } = memorySettings;
        const { data, error } = await supabase
          .from("site_settings")
          .insert(insertPayload)
          .select()
          .single();
        if (error) throw new Error(error.message);
        if (data) return { ...memorySettings, ...data, rating_score: Number(data.rating_score) };
      }
    }
  }
  return memorySettings;
}

// ==============================================================================
// 2. SERVICES
// ==============================================================================

export async function getDbServices(includeInactive = false): Promise<DbService[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseServerClient();
      if (supabase) {
        let q = supabase.from("services").select("*").order("order_index", { ascending: true });
        if (!includeInactive) {
          q = q.eq("is_active", true);
        }
        const { data, error } = await q;
        if (!error && data && data.length > 0) {
          return data;
        }
      }
    } catch (e) {
      console.warn("Supabase fetch services failed, falling back to memory:", e);
    }
  }
  return includeInactive ? memoryServices : memoryServices.filter((s) => s.is_active);
}

export async function saveDbService(service: DbService): Promise<DbService> {
  const existingIdx = memoryServices.findIndex((s) => s.id === service.id || s.slug === service.slug);
  const nowService: DbService = {
    ...service,
    id: service.id || (existingIdx >= 0 ? memoryServices[existingIdx].id : `svc-${Date.now()}`),
  };

  if (existingIdx >= 0) {
    memoryServices[existingIdx] = nowService;
  } else {
    memoryServices.push(nowService);
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { id, ...rest } = service;
      const payload = isUuid(id) ? { id, ...rest } : rest;
      const { data, error } = await supabase
        .from("services")
        .upsert(payload, { onConflict: "slug" })
        .select()
        .single();
      if (error) throw new Error(error.message);
      if (data) return data;
    }
  }
  return nowService;
}

export async function deleteDbService(idOrSlug: string): Promise<boolean> {
  memoryServices = memoryServices.filter((s) => s.id !== idOrSlug && s.slug !== idOrSlug);
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const q = supabase.from("services").delete();
      const { error } = isUuid(idOrSlug) ? await q.eq("id", idOrSlug) : await q.eq("slug", idOrSlug);
      if (error) throw new Error(error.message);
    }
  }
  return true;
}

// ==============================================================================
// 3. DOCTORS
// ==============================================================================

export async function getDbDoctors(includeInactive = false): Promise<DbDoctor[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseServerClient();
      if (supabase) {
        let q = supabase.from("doctors").select("*").order("order_index", { ascending: true });
        if (!includeInactive) {
          q = q.eq("is_active", true);
        }
        const { data, error } = await q;
        if (!error && data && data.length > 0) {
          return data.map(decodeDoctorRow);
        }
      }
    } catch (e) {
      console.warn("Supabase fetch doctors failed, falling back to memory:", e);
    }
  }
  const list = includeInactive ? memoryDoctors : memoryDoctors.filter((d) => d.is_active);
  return list.map(decodeDoctorRow);
}

export async function saveDbDoctor(doctor: DbDoctor): Promise<DbDoctor> {
  const existingIdx = memoryDoctors.findIndex((d) => d.id === doctor.id || d.slug === doctor.slug);
  const nowDoctor: DbDoctor = decodeDoctorRow({
    ...doctor,
    id: doctor.id || (existingIdx >= 0 ? memoryDoctors[existingIdx].id : `doc-${Date.now()}`),
  });

  if (existingIdx >= 0) {
    memoryDoctors[existingIdx] = nowDoctor;
  } else {
    memoryDoctors.push(nowDoctor);
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const dbFields = encodeDoctorPayload(nowDoctor);
      const payload = isUuid(doctor.id) ? { id: doctor.id, ...dbFields } : dbFields;
      const { data, error } = await supabase
        .from("doctors")
        .upsert(payload, { onConflict: "slug" })
        .select()
        .single();
      if (error) throw new Error(error.message);
      if (data) return decodeDoctorRow(data);
    }
  }
  return nowDoctor;
}

export async function deleteDbDoctor(idOrSlug: string): Promise<boolean> {
  memoryDoctors = memoryDoctors.filter((d) => d.id !== idOrSlug && d.slug !== idOrSlug);
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const q = supabase.from("doctors").delete();
      const { error } = isUuid(idOrSlug) ? await q.eq("id", idOrSlug) : await q.eq("slug", idOrSlug);
      if (error) throw new Error(error.message);
    }
  }
  return true;
}

// ==============================================================================
// 4. REVIEWS
// ==============================================================================

export async function getDbReviews(includeInactive = false): Promise<DbReview[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseServerClient();
      if (supabase) {
        let q = supabase.from("reviews").select("*").order("order_index", { ascending: true });
        if (!includeInactive) {
          q = q.eq("is_active", true);
        }
        const { data, error } = await q;
        if (!error && data && data.length > 0) {
          return data;
        }
      }
    } catch (e) {
      console.warn("Supabase fetch reviews failed, falling back to memory:", e);
    }
  }
  return includeInactive ? memoryReviews : memoryReviews.filter((r) => r.is_active);
}

export async function saveDbReview(review: DbReview): Promise<DbReview> {
  const existingIdx = memoryReviews.findIndex((r) => r.id === review.id);
  const nowReview: DbReview = {
    ...review,
    id: review.id || `rev-${Date.now()}`,
  };

  if (existingIdx >= 0) {
    memoryReviews[existingIdx] = nowReview;
  } else {
    memoryReviews.push(nowReview);
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { id, ...rest } = review;
      const query = isUuid(id)
        ? supabase.from("reviews").update(rest).eq("id", id).select().single()
        : supabase.from("reviews").insert(rest).select().single();
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      if (data) return data;
    }
  }
  return nowReview;
}

export async function deleteDbReview(id: string): Promise<boolean> {
  memoryReviews = memoryReviews.filter((r) => r.id !== id);
  if (isSupabaseConfigured() && isUuid(id)) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { error } = await supabase.from("reviews").delete().eq("id", id);
      if (error) throw new Error(error.message);
    }
  }
  return true;
}

// ==============================================================================
// 5. VIDEOS & REELS (Facebook & YouTube with Live Preview)
// ==============================================================================

export async function getDbVideos(includeInactive = false): Promise<DbVideo[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseServerClient();
      if (supabase) {
        let q = supabase.from("videos").select("*").order("order_index", { ascending: true });
        if (!includeInactive) {
          q = q.eq("is_active", true);
        }
        const { data, error } = await q;
        if (!error && data && data.length > 0) {
          return data;
        }
      }
    } catch (e) {
      console.warn("Supabase fetch videos failed, falling back to memory:", e);
    }
  }
  return includeInactive ? memoryVideos : memoryVideos.filter((v) => v.is_active);
}

export async function saveDbVideo(video: DbVideo): Promise<DbVideo> {
  const existingIdx = memoryVideos.findIndex((v) => v.id === video.id || v.video_id === video.video_id);
  const nowVideo: DbVideo = {
    ...video,
    id: video.id || (existingIdx >= 0 ? memoryVideos[existingIdx].id : `vid-${Date.now()}`),
  };

  if (existingIdx >= 0) {
    memoryVideos[existingIdx] = nowVideo;
  } else {
    memoryVideos.push(nowVideo);
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { id, ...rest } = video;
      const query = isUuid(id)
        ? supabase.from("videos").update(rest).eq("id", id).select().single()
        : supabase.from("videos").insert(rest).select().single();
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      if (data) return data;
    }
  }
  return nowVideo;
}

export async function deleteDbVideo(id: string): Promise<boolean> {
  memoryVideos = memoryVideos.filter((v) => v.id !== id);
  if (isSupabaseConfigured() && isUuid(id)) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { error } = await supabase.from("videos").delete().eq("id", id);
      if (error) throw new Error(error.message);
    }
  }
  return true;
}

// ==============================================================================
// 6. GALLERY ITEMS
// ==============================================================================

export async function getDbGallery(includeInactive = false): Promise<DbGalleryItem[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseServerClient();
      if (supabase) {
        let q = supabase.from("gallery_items").select("*").order("order_index", { ascending: true });
        if (!includeInactive) {
          q = q.eq("is_active", true);
        }
        const { data, error } = await q;
        if (!error && data && data.length > 0) {
          return data;
        }
      }
    } catch (e) {
      console.warn("Supabase fetch gallery failed, falling back to memory:", e);
    }
  }
  return includeInactive ? memoryGallery : memoryGallery.filter((g) => g.is_active);
}

export async function saveDbGalleryItem(item: DbGalleryItem): Promise<DbGalleryItem> {
  const existingIdx = memoryGallery.findIndex((g) => g.id === item.id);
  const nowItem: DbGalleryItem = {
    ...item,
    id: item.id || `gal-${Date.now()}`,
  };

  if (existingIdx >= 0) {
    memoryGallery[existingIdx] = nowItem;
  } else {
    memoryGallery.push(nowItem);
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { id, ...rest } = item;
      const query = isUuid(id)
        ? supabase.from("gallery_items").update(rest).eq("id", id).select().single()
        : supabase.from("gallery_items").insert(rest).select().single();
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      if (data) return data;
    }
  }
  return nowItem;
}

export async function deleteDbGalleryItem(id: string): Promise<boolean> {
  memoryGallery = memoryGallery.filter((g) => g.id !== id);
  if (isSupabaseConfigured() && isUuid(id)) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { error } = await supabase.from("gallery_items").delete().eq("id", id);
      if (error) throw new Error(error.message);
    }
  }
  return true;
}

// ==============================================================================
// 7. APPOINTMENTS (Bookings)
// ==============================================================================

export async function getDbAppointments(): Promise<DbAppointment[]> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdminClient();
      if (supabase) {
        const { data, error } = await supabase.from("appointments").select("*").order("created_at", { ascending: false });
        if (!error && data) {
          return data;
        }
      }
    } catch (e) {
      console.warn("Supabase fetch appointments failed, falling back to memory:", e);
    }
  }
  return memoryAppointments;
}

export async function createDbAppointment(apt: Omit<DbAppointment, "id" | "created_at" | "status">): Promise<DbAppointment> {
  const newApt: DbAppointment = {
    ...apt,
    id: `apt-${Date.now()}`,
    status: "pending",
    created_at: new Date().toISOString(),
  };
  memoryAppointments.unshift(newApt);

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient() || getSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("appointments")
        .insert({ ...apt, status: "pending" })
        .select()
        .single();
      if (error) throw new Error(error.message);
      if (data) return data;
    }
  }
  return newApt;
}

export async function updateDbAppointmentStatus(id: string, status: DbAppointment["status"]): Promise<boolean> {
  const item = memoryAppointments.find((a) => a.id === id);
  if (item) {
    item.status = status;
  }

  if (isSupabaseConfigured() && isUuid(id)) {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      const { error } = await supabase.from("appointments").update({ status }).eq("id", id);
      if (error) throw new Error(error.message);
    }
  }
  return true;
}
