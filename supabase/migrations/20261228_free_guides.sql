-- ==============================================================================
-- One Smile Dental Lounge - Free Patient Guides & Lead Magnet Migration
-- Run this safely in Supabase SQL Editor (idempotent / non-destructive).
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. freebie_guides (Admin-uploaded PDF care guides & aftercare handouts)
CREATE TABLE IF NOT EXISTS freebie_guides (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title_en VARCHAR(200) NOT NULL,
    title_bn VARCHAR(200) DEFAULT '',
    description_en TEXT DEFAULT '',
    description_bn TEXT DEFAULT '',
    category VARCHAR(80) NOT NULL DEFAULT 'general',
    storage_path TEXT NOT NULL,
    original_filename VARCHAR(255) NOT NULL DEFAULT 'guide.pdf',
    file_size_bytes BIGINT NOT NULL DEFAULT 0 CHECK (file_size_bytes >= 0),
    page_count INTEGER DEFAULT NULL CHECK (page_count IS NULL OR page_count >= 1),
    download_count INTEGER NOT NULL DEFAULT 0 CHECK (download_count >= 0),
    order_index INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_freebie_guides_active ON freebie_guides (is_active);
CREATE INDEX IF NOT EXISTS idx_freebie_guides_order ON freebie_guides (order_index);
CREATE INDEX IF NOT EXISTS idx_freebie_guides_category ON freebie_guides (category);

-- 2. freebie_leads (Patients who submitted the lead form to unlock PDFs)
CREATE TABLE IF NOT EXISTS freebie_leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    gender VARCHAR(30) DEFAULT '',
    age INTEGER DEFAULT NULL CHECK (age IS NULL OR (age >= 1 AND age <= 120)),
    email VARCHAR(255) DEFAULT '',
    lang VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (lang IN ('en', 'bn')),
    ip_address VARCHAR(45) DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_freebie_leads_created ON freebie_leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_freebie_leads_phone ON freebie_leads (phone);

-- 3. freebie_settings (Popup & page copy controlled from Admin Panel)
CREATE TABLE IF NOT EXISTS freebie_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    is_popup_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    is_mini_button_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    scroll_trigger_percent INTEGER NOT NULL DEFAULT 22 CHECK (scroll_trigger_percent >= 5 AND scroll_trigger_percent <= 90),
    popup_badge_en VARCHAR(60) NOT NULL DEFAULT 'Free Patient Gift',
    popup_badge_bn VARCHAR(80) NOT NULL DEFAULT 'ফ্রি পেশেন্ট গাইড',
    popup_title_en VARCHAR(160) NOT NULL DEFAULT 'Free Dental Care PDF Guides',
    popup_title_bn VARCHAR(200) NOT NULL DEFAULT 'চিকিৎসা পরবর্তী ফ্রি PDF গাইড',
    popup_subtitle_en TEXT NOT NULL DEFAULT 'Get aftercare checklists for Root Canal, Implants & more — prepared by our doctors.',
    popup_subtitle_bn TEXT NOT NULL DEFAULT 'রুট ক্যানাল, ইমপ্লান্ট ও অন্যান্য চিকিৎসার পর কী মেনে চলবেন — ডাক্তারদের তৈরি ফ্রি চেকলিস্ট।',
    popup_cta_en VARCHAR(60) NOT NULL DEFAULT 'Get Free Guides',
    popup_cta_bn VARCHAR(80) NOT NULL DEFAULT 'ফ্রি গাইড নিন',
    form_title_en VARCHAR(180) NOT NULL DEFAULT 'Unlock Free Dental Care Guides',
    form_title_bn VARCHAR(220) NOT NULL DEFAULT 'ফ্রি ডেন্টাল কেয়ার গাইড আনলক করুন',
    form_subtitle_en TEXT NOT NULL DEFAULT 'Share your details once to get instant access to preview and download all doctor-prepared PDF guides for 7 days.',
    form_subtitle_bn TEXT NOT NULL DEFAULT 'একবার তথ্য দিলেই ৭ দিনের জন্য আমাদের ডাক্তারদের তৈরি সব PDF গাইড প্রিভিউ ও ডাউনলোড করতে পারবেন।',
    library_title_en VARCHAR(180) NOT NULL DEFAULT 'Your Free Dental Care Guides',
    library_subtitle_en TEXT NOT NULL DEFAULT 'Preview or download any aftercare checklist prepared by One Smile Dental Lounge.',
    library_title_bn VARCHAR(220) NOT NULL DEFAULT 'আপনার ফ্রি ডেন্টাল কেয়ার গাইডসমূহ',
    library_subtitle_bn TEXT NOT NULL DEFAULT 'ওয়ান স্মাইল ডেন্টাল লাউঞ্জের তৈরি যেকোনো আফটারকেয়ার গাইড প্রিভিউ বা ডাউনলোড করুন।',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default settings row if empty
INSERT INTO freebie_settings (is_popup_enabled)
SELECT TRUE
WHERE NOT EXISTS (SELECT 1 FROM freebie_settings);

-- 4. Row Level Security (Zero-Trust: PDFs & Leads are NEVER publicly readable via anon key)
ALTER TABLE freebie_guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE freebie_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE freebie_settings ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'freebie_settings' AND policyname = 'Public read freebie_settings'
  ) THEN
    CREATE POLICY "Public read freebie_settings" ON freebie_settings FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'freebie_guides' AND policyname = 'Admin full access freebie_guides'
  ) THEN
    CREATE POLICY "Admin full access freebie_guides" ON freebie_guides FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'freebie_leads' AND policyname = 'Admin full access freebie_leads'
  ) THEN
    CREATE POLICY "Admin full access freebie_leads" ON freebie_leads FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'freebie_settings' AND policyname = 'Admin full access freebie_settings'
  ) THEN
    CREATE POLICY "Admin full access freebie_settings" ON freebie_settings FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
  END IF;
END $$;

-- 5. Updated-at triggers (reuses trigger_set_timestamp if it exists, creates if not)
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_timestamp_freebie_guides ON freebie_guides;
CREATE TRIGGER set_timestamp_freebie_guides
  BEFORE UPDATE ON freebie_guides
  FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

DROP TRIGGER IF EXISTS set_timestamp_freebie_settings ON freebie_settings;
CREATE TRIGGER set_timestamp_freebie_settings
  BEFORE UPDATE ON freebie_settings
  FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

-- 6. Private Storage Bucket for PDFs (Note: upload API also auto-ensures this bucket)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('private-guides', 'private-guides', false, 20971520, ARRAY['application/pdf'])
ON CONFLICT (id) DO NOTHING;
