import { z } from "zod";

// Admin Authentication Schema
export const LoginSchema = z.object({
  email: z.string().email("Please provide a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

// Site Settings Schema
export const SiteSettingsSchema = z.object({
  clinic_name: z.string().min(2).max(150),
  phone: z.string().min(5).max(30),
  phone_2: z.string().max(30).optional().default(""),
  phone_tel: z.string().min(5).max(30),
  whatsapp: z.string().min(5).max(30),
  address: z.string().min(5),
  address_note: z.string().max(150).optional().default(""),
  hours_en: z.string().min(3).max(100),
  hours_bn: z.string().min(3).max(100),
  facebook_url: z.string().url(),
  google_reviews_url: z.string().url().optional().or(z.literal("")),
  map_embed: z.string().min(10),
  map_link: z.string().url().optional().or(z.literal("")),
  rating_score: z.number().min(0).max(5).default(4.8),
  rating_count: z.number().int().min(0).default(376),
});

// Service Schema
export const ServiceSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens."),
  name_en: z.string().min(2).max(150),
  name_bn: z.string().min(2).max(150),
  short_en: z.string().min(5),
  short_bn: z.string().min(5),
  intro_en: z.string().min(5),
  intro_bn: z.string().min(5),
  img: z.string().optional().default(""),
  groups: z.array(
    z.object({
      title: z.string().optional(),
      items: z.array(
        z.object({
          name: z.string().min(1),
          d: z.string().min(1),
        })
      ),
    })
  ).default([]),
  order_index: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

// Doctor Schema
export const DoctorTrainingItemSchema = z.object({
  title_en: z.string().min(1),
  title_bn: z.string().optional().default(""),
  place_en: z.string().min(1),
  place_bn: z.string().optional().default(""),
});

export const DoctorSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
  name: z.string().min(2).max(150),
  initials: z.string().min(1).max(10),
  role_en: z.string().min(2).max(200),
  role_bn: z.string().min(2).max(200),
  creds: z.string().min(2),
  bio_en: z.string().optional().default(""),
  bio_bn: z.string().optional().default(""),
  photo_url: z.string().optional().default(""),
  modal_photo_url: z.string().optional().default(""),
  story_eyebrow_en: z.string().optional().default(""),
  story_eyebrow_bn: z.string().optional().default(""),
  story_heading_en: z.string().optional().default(""),
  story_heading_bn: z.string().optional().default(""),
  story_body_en: z.string().optional().default(""),
  story_body_bn: z.string().optional().default(""),
  story_photo_url: z.string().optional().default(""),
  story_training: z.array(DoctorTrainingItemSchema).optional().default([]),
  is_lead: z.boolean().default(false),
  order_index: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

// Review Schema
export const ReviewSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2).max(120),
  rating: z.number().int().min(1).max(5).default(5),
  text: z.string().min(5),
  link: z.string().optional().default(""),
  when_date: z.string().min(1).max(60).default("Recent"),
  is_featured: z.boolean().default(true),
  is_active: z.boolean().default(true),
  order_index: z.number().int().default(0),
});

// Video / Reel Schema
export const VideoSchema = z.object({
  id: z.string().uuid().optional(),
  platform: z.enum(["facebook_reel", "youtube"]),
  video_id: z.string().min(1).max(100),
  original_url: z.string().min(1),
  embed_url: z.string().min(1),
  views: z.string().max(30).default("1K"),
  topic: z.string().max(80).default("general"),
  caption_en: z.string().optional().default(""),
  caption_bn: z.string().optional().default(""),
  is_featured: z.boolean().default(false),
  order_index: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

// Gallery Item Schema
export const GalleryItemSchema = z.object({
  id: z.string().uuid().optional(),
  title_en: z.string().max(150).optional().default(""),
  title_bn: z.string().max(150).optional().default(""),
  image_url: z.string().min(1),
  category: z.enum(["lounge", "clinic", "treatments", "microscope", "smile-makeover", "equipment"]).default("clinic"),
  caption_en: z.string().optional().default(""),
  caption_bn: z.string().optional().default(""),
  order_index: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

// Appointment Booking Schema
export const AppointmentSchema = z.object({
  patient_name: z.string().min(2, "Name is required").max(150),
  phone: z.string().regex(/^(?:\+?88)?01[3-9]\d{8}$/, "Please enter a valid Bangladeshi mobile number."),
  treatment: z.string().max(150).optional().default(""),
  preferred_date: z.string().max(50).optional().default(""),
  preferred_time: z.string().max(50).optional().default(""),
  preferred_doctor: z.string().max(150).optional().default(""),
  notes: z.string().max(1000).optional().default(""),
});

// Appointment Status Update Schema
export const AppointmentStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
});

// ==============================================================================
// Free Patient Guides / Lead Magnet Schemas
// ==============================================================================

export const GUIDE_CATEGORIES = [
  "general",
  "root-canal",
  "implant",
  "whitening",
  "braces-aligners",
  "cosmetic",
  "gum-care",
  "kids-dental",
  "surgery-aftercare",
] as const;

export const FreebieLeadSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(150),
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+?88)?01[3-9]\d{8}$/, "Please enter a valid Bangladeshi mobile number (e.g. 01710077399)."),
  gender: z
    .enum(["", "male", "female", "other", "prefer_not_to_say"])
    .optional()
    .default(""),
  age: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((val) => {
      if (val === "" || val === null || val === undefined) return null;
      const num = typeof val === "number" ? val : Number(String(val).trim());
      return Number.isFinite(num) ? Math.trunc(num) : NaN;
    })
    .refine((val) => val === null || (val >= 1 && val <= 120), {
      message: "Age must be between 1 and 120.",
    }),
  email: z
    .string()
    .trim()
    .max(255)
    .optional()
    .default("")
    .refine((val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: "Please enter a valid email address.",
    }),
  lang: z.enum(["en", "bn"]).optional().default("en"),
});

export const FreebieGuideSchema = z.object({
  id: z.string().uuid().optional(),
  title_en: z.string().trim().min(2, "English title is required.").max(200),
  title_bn: z.string().trim().max(200).optional().default(""),
  description_en: z.string().trim().max(1000).optional().default(""),
  description_bn: z.string().trim().max(1000).optional().default(""),
  category: z.enum(GUIDE_CATEGORIES).default("general"),
  storage_path: z
    .string()
    .trim()
    .min(3, "Please upload a PDF file first.")
    .max(500)
    .refine((p) => !p.includes("..") && !p.startsWith("/"), {
      message: "Invalid storage path.",
    }),
  original_filename: z.string().trim().min(1).max(255).default("guide.pdf"),
  file_size_bytes: z.number().int().min(0).max(25 * 1024 * 1024).default(0),
  page_count: z.number().int().min(1).max(500).nullable().optional().default(null),
  order_index: z.number().int().min(0).max(10000).default(0),
  is_active: z.boolean().default(true),
});

export const FreebieSettingsSchema = z.object({
  is_popup_enabled: z.boolean().default(true),
  is_mini_button_enabled: z.boolean().default(true),
  scroll_trigger_percent: z.number().int().min(5).max(90).default(22),
  popup_badge_en: z.string().trim().min(1).max(60),
  popup_badge_bn: z.string().trim().max(80).optional().default(""),
  popup_title_en: z.string().trim().min(2).max(160),
  popup_title_bn: z.string().trim().max(200).optional().default(""),
  popup_subtitle_en: z.string().trim().max(400).optional().default(""),
  popup_subtitle_bn: z.string().trim().max(400).optional().default(""),
  popup_cta_en: z.string().trim().min(1).max(60),
  popup_cta_bn: z.string().trim().max(80).optional().default(""),
  form_title_en: z.string().trim().min(2).max(180),
  form_title_bn: z.string().trim().max(220).optional().default(""),
  form_subtitle_en: z.string().trim().max(500).optional().default(""),
  form_subtitle_bn: z.string().trim().max(500).optional().default(""),
  library_title_en: z.string().trim().min(2).max(180),
  library_title_bn: z.string().trim().max(220).optional().default(""),
  library_subtitle_en: z.string().trim().max(500).optional().default(""),
  library_subtitle_bn: z.string().trim().max(500).optional().default(""),
});
