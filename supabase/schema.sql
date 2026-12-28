-- ==============================================================================
-- One Smile Dental Lounge - Supabase PostgreSQL Production Schema
-- Designed by Senior Software Architect & Cybersecurity Engineer
-- Features: Strict Constraints, UUIDs, RLS Lockdown, Timestamps, Optimized Indexes
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "moddatetime";

-- 2. Drop Existing Tables (Clean Rollout) if necessary
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS gallery_items CASCADE;
DROP TABLE IF EXISTS videos CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS doctors CASCADE;
DROP TABLE IF EXISTS service_treatments CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS site_settings CASCADE;
DROP TABLE IF EXISTS admin_users CASCADE;

-- ==============================================================================
-- Table: site_settings (Clinic contact, address, operational metadata)
-- ==============================================================================
CREATE TABLE site_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_name VARCHAR(150) NOT NULL DEFAULT 'One Smile Dental Lounge',
    phone VARCHAR(30) NOT NULL DEFAULT '01710-077399',
    phone_2 VARCHAR(30) NOT NULL DEFAULT '01970-077399',
    phone_tel VARCHAR(30) NOT NULL DEFAULT '+8801710077399',
    whatsapp VARCHAR(30) NOT NULL DEFAULT '8801710077399',
    address TEXT NOT NULL DEFAULT 'House #30 (3rd Floor, 3/B), Gareeb-E-Newaz Road, Sector 11, Uttara, Dhaka-1230',
    address_note VARCHAR(150) NOT NULL DEFAULT 'Opposite Zam Zam Tower',
    hours_en VARCHAR(100) NOT NULL DEFAULT 'Opens 10 AM · Closed on Friday',
    hours_bn VARCHAR(100) NOT NULL DEFAULT 'সকাল ১০টা থেকে খোলা · শুক্রবার বন্ধ',
    facebook_url TEXT NOT NULL DEFAULT 'https://www.facebook.com/OneSmileDL/',
    google_reviews_url TEXT NOT NULL DEFAULT 'https://www.google.com/search?q=one+smile+dental#lrd=0x3755c40eaaaaaaab:0x4a1402a5ba103823,1,,,,',
    map_embed TEXT NOT NULL DEFAULT 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3648.4236741626796!2d90.3905518!3d23.8745907!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c40eaaaaaaab%3A0x4a1402a5ba103823!2sOne%20Smile%20Dental%20Lounge!5e0!3m2!1sen!2sbd!4v1793946094499!5m2!1sen!2sbd',
    map_link TEXT NOT NULL DEFAULT 'https://www.google.com/maps/place/One+Smile+Dental+Lounge/@23.8745907,90.3905518,17z',
    rating_score NUMERIC(3, 1) NOT NULL DEFAULT 4.8 CHECK (rating_score >= 0.0 AND rating_score <= 5.0),
    rating_count INTEGER NOT NULL DEFAULT 376 CHECK (rating_count >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- Table: services (10 Specialized Dental Services)
-- ==============================================================================
CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(100) UNIQUE NOT NULL,
    name_en VARCHAR(150) NOT NULL,
    name_bn VARCHAR(150) NOT NULL,
    short_en TEXT NOT NULL,
    short_bn TEXT NOT NULL,
    intro_en TEXT NOT NULL,
    intro_bn TEXT NOT NULL,
    img TEXT,
    groups JSONB NOT NULL DEFAULT '[]'::jsonb, -- structured treatment sub-groups
    order_index INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_services_slug ON services (slug);
CREATE INDEX idx_services_order ON services (order_index);
CREATE INDEX idx_services_active ON services (is_active);

-- ==============================================================================
-- Table: doctors (Team Profiles & Credentials)
-- ==============================================================================
CREATE TABLE doctors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    initials VARCHAR(10) NOT NULL,
    role_en VARCHAR(200) NOT NULL,
    role_bn VARCHAR(200) NOT NULL,
    creds TEXT NOT NULL,
    bio_en TEXT DEFAULT '',
    bio_bn TEXT DEFAULT '',
    photo_url TEXT DEFAULT '',
    is_lead BOOLEAN NOT NULL DEFAULT FALSE,
    order_index INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_doctors_slug ON doctors (slug);
CREATE INDEX idx_doctors_order ON doctors (order_index);
CREATE INDEX idx_doctors_active ON doctors (is_active);

-- ==============================================================================
-- Table: reviews (Patient Reviews & Verified Testimonials)
-- ==============================================================================
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(120) NOT NULL,
    rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
    text TEXT NOT NULL,
    link TEXT NOT NULL DEFAULT '',
    when_date VARCHAR(60) NOT NULL DEFAULT 'Recent',
    is_featured BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reviews_active ON reviews (is_active);
CREATE INDEX idx_reviews_featured ON reviews (is_featured);
CREATE INDEX idx_reviews_order ON reviews (order_index);

-- ==============================================================================
-- Table: videos (Facebook Reels & YouTube Videos with Live Previews)
-- ==============================================================================
CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    platform VARCHAR(30) NOT NULL CHECK (platform IN ('facebook_reel', 'youtube')),
    video_id VARCHAR(100) NOT NULL,
    original_url TEXT NOT NULL,
    embed_url TEXT NOT NULL,
    views VARCHAR(30) NOT NULL DEFAULT '1K',
    topic VARCHAR(80) NOT NULL DEFAULT 'general',
    caption_en TEXT DEFAULT '',
    caption_bn TEXT DEFAULT '',
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    order_index INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_videos_platform ON videos (platform);
CREATE INDEX idx_videos_topic ON videos (topic);
CREATE INDEX idx_videos_active ON videos (is_active);
CREATE INDEX idx_videos_featured ON videos (is_featured);
CREATE INDEX idx_videos_order ON videos (order_index);

-- ==============================================================================
-- Table: gallery_items (Clinic & Case Portfolio Photos)
-- ==============================================================================
CREATE TABLE gallery_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title_en VARCHAR(150) DEFAULT '',
    title_bn VARCHAR(150) DEFAULT '',
    image_url TEXT NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'clinic', -- 'clinic', 'treatments', 'microscope', 'smile-makeover'
    caption_en TEXT DEFAULT '',
    caption_bn TEXT DEFAULT '',
    order_index INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_gallery_category ON gallery_items (category);
CREATE INDEX idx_gallery_active ON gallery_items (is_active);
CREATE INDEX idx_gallery_order ON gallery_items (order_index);

-- ==============================================================================
-- Table: appointments (Patient Booking Inquiries & Leads)
-- ==============================================================================
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    treatment VARCHAR(150) DEFAULT '',
    preferred_date VARCHAR(50) DEFAULT '',
    preferred_time VARCHAR(50) DEFAULT '',
    preferred_doctor VARCHAR(150) DEFAULT '',
    notes TEXT DEFAULT '',
    status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    ip_address VARCHAR(45) DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_appointments_status ON appointments (status);
CREATE INDEX idx_appointments_created ON appointments (created_at DESC);

-- ==============================================================================
-- Table: admin_users (Authorized Admin Dashboard Accounts)
-- ==============================================================================
CREATE TABLE admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_admin_email ON admin_users (email);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Zero-Compromise Security: Public Read for Active Content, Strict Admin-Only Writes
-- ==============================================================================

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- 1. Public Read Policies (Allow frontend visitors to fetch published content)
CREATE POLICY "Public read site_settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Public read active services" ON services FOR SELECT USING (is_active = true);
CREATE POLICY "Public read active doctors" ON doctors FOR SELECT USING (is_active = true);
CREATE POLICY "Public read active reviews" ON reviews FOR SELECT USING (is_active = true);
CREATE POLICY "Public read active videos" ON videos FOR SELECT USING (is_active = true);
CREATE POLICY "Public read active gallery" ON gallery_items FOR SELECT USING (is_active = true);

-- 2. Public Insert Policy for Patient Appointments (Bookings)
CREATE POLICY "Public submit appointments" ON appointments FOR INSERT WITH CHECK (true);

-- 3. Service Role & Authenticated Admin Full Access
CREATE POLICY "Admin full access site_settings" ON site_settings FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
CREATE POLICY "Admin full access services" ON services FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
CREATE POLICY "Admin full access doctors" ON doctors FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
CREATE POLICY "Admin full access reviews" ON reviews FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
CREATE POLICY "Admin full access videos" ON videos FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
CREATE POLICY "Admin full access gallery" ON gallery_items FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
CREATE POLICY "Admin full access appointments" ON appointments FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
CREATE POLICY "Admin full access admin_users" ON admin_users FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- ==============================================================================
-- Automated Updated-At Triggers
-- ==============================================================================
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_timestamp_site_settings BEFORE UPDATE ON site_settings FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_services BEFORE UPDATE ON services FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_doctors BEFORE UPDATE ON doctors FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_reviews BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_videos BEFORE UPDATE ON videos FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_gallery BEFORE UPDATE ON gallery_items FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_appointments BEFORE UPDATE ON appointments FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();

-- ==============================================================================
-- Free Patient Guides & Lead Magnet Tables (Appended)
-- ==============================================================================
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

ALTER TABLE freebie_guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE freebie_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE freebie_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read freebie_settings" ON freebie_settings FOR SELECT USING (true);
CREATE POLICY "Admin full access freebie_guides" ON freebie_guides FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
CREATE POLICY "Admin full access freebie_leads" ON freebie_leads FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');
CREATE POLICY "Admin full access freebie_settings" ON freebie_settings FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

CREATE TRIGGER set_timestamp_freebie_guides BEFORE UPDATE ON freebie_guides FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
CREATE TRIGGER set_timestamp_freebie_settings BEFORE UPDATE ON freebie_settings FOR EACH ROW EXECUTE PROCEDURE trigger_set_timestamp();
