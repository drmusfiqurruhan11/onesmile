# One Smile Dental Lounge: Developer Handover (A to Z)

Client: **One Smile Dental Lounge**, Dr. Md. Musfiqur Ruhan, Uttara, Dhaka.
Prepared by: Benzadid Intelligence. Date: 11 November 2026.
Audience: the developer who takes over, and any AI coding model working for them.

Read this file first, top to bottom. Then read `10_SERVICE_PAGE_PLAYBOOK.md`. Every rule here is a client decision. Do not change any of them without asking Shadly.

---

## 0. Quick start

| Item | Value |
|---|---|
| Framework | **Next.js 15 (App Router)**, React 19, TypeScript 5.9 |
| Styling | **Tailwind CSS v4** (`@tailwindcss/postcss`), brand tokens as CSS variables in `app/globals.css` |
| Motion | **GSAP 3.13** + `@gsap/react`, **Lenis 1.3** smooth scroll, plain CSS keyframes, SVG |
| Icons | `lucide-react` (thin stroke, 1.75) |
| Fonts | `next/font/google`: **Fraunces** (display), **Plus Jakarta Sans** (body), **Hind Siliguri** (all Bangla) |
| Code folder | `03_website/` |
| Run | `cd 03_website` → `npm ci` → `npm run dev` → http://localhost:3120 |
| Build | `npm run build` then `npm start` (port 3120) |
| Backend today | **None.** All content is in TypeScript files. The booking form opens WhatsApp. |
| Git | `03_website` is **not a git repository yet**. Run `git init` and make a first commit before you change anything. |
| Hosting plan | Vercel (frontend) + Supabase (database, auth, storage). Nothing is deployed yet. |

The first `npm run dev` compile takes 1–3 minutes on a slow laptop. That is normal.

---

## 1. Folder map

```
20. One Lounge Dental_Dr. Ruhan/
├─ DEVELOPER_HANDOVER.md          ← this file
├─ 00_PROJECT_INTAKE_BRIEF.md     client brief (who, what, tone)
├─ 01_DESIGN_RESEARCH_MOODBOARD.md
├─ 02_DESIGN_SYSTEM_COLOR_FONT_ANIMATION.md   older design system (colours in §3 here win)
├─ 03_PLAN_v2_PAGE_FLOW_ANIMATION_COPY.md
├─ 04_IMAGE_PROMPTS_BANGLADESHI.md            image prompt rules
├─ 05/06 copy options + EN/BN copy sheet
├─ 07_SERVICES_IMAGE_PLAN.md
├─ 08_PLAN_v3_LOGO_PAGES_REVIEWS_REELS.md
├─ 09_SITEMAP_NAV_CTA_PLAN.md
├─ 10_SERVICE_PAGE_PLAYBOOK.md    ★ how every service page is built (read it)
├─ 11_CONTACT_BOOKING_PAGE_PLAN.md
├─ 1. Informations from Doctor about chamber/   raw client material (PDF menu, photos)
├─ 04_images/                     master copies of every generated image + PROMPTS.md per page
├─ tools/compare_before_after.py  finds the changed spot between a before/after image pair
└─ 03_website/                    ★ the Next.js app
   ├─ app/                        routes (English at /, Bangla at /bn/...)
   ├─ components/                 every section and interaction (one file each)
   │  └─ views/                   HomeView.tsx, InnerViews.tsx (page assembly)
   ├─ lib/                        site.ts, copy.ts, i18n.ts, reviews.ts, reels.ts, useLang.ts
   ├─ content/copy.en-bn.json     copy sheet export
   └─ public/                     images, one folder per page
```

---

## 2. Routes (what exists)

Every page exists twice: English at `/...` and Bangla at `/bn/...`. The site always opens in **English**. No auto language detection. The header has a `বাংলা` / `English` switch.

| Route | View | Status |
|---|---|---|
| `/` | `HomeView` | ✅ Built |
| `/services` | `ServicesView` | ✅ Built (list of 10 services) |
| `/services/[slug]` | `ServiceView` | ✅ All 10 built (see §6) |
| `/our-story` | `StoryView` | ⚠️ Layout built, **story text and photo are placeholders** |
| `/doctors` | `DoctorsView` | ⚠️ Built, **no doctor photos** (initials circles) |
| `/gallery` | `GalleryView` | ⚠️ Layout built, **6 empty placeholder tiles** |
| `/reviews` | `ReviewsView` | ✅ Built (16 real Google reviews) |
| `/contact` | `ContactView` | ✅ Built, booking form at `#book` |
| `/blog` | none | ❌ **Not built** (see §8) |

The 10 service slugs: `fillings`, `root-canal`, `crowns-bridges`, `dentures`, `veneers-esthetic`, `whitening`, `gum-care`, `oral-surgery`, `children`, `dental-implants`.

---

## 3. Brand rules (LOCKED)

### 3.1 Colours (from `app/globals.css`)

| Token | Hex | Use |
|---|---|---|
| `--green-500` | **#93B03C** | Brand green. **All CTA buttons**, highlights, green sections |
| `--green-700` | #5E7524 | Button hover, green text on white, eyebrows |
| `--green-900` | #2F3A17 | Very dark green text |
| `--green-300` | #C3CF98 | Soft borders |
| `--green-100` | #F2F4E8 | Light green fills, icon circles, tags |
| `--plum-600` | **#5A409B** | Brand purple. Purple sections (solid) |
| `--plum-700` | #43346A | Dark purple text |
| `--plum-100` | #ECE9F3 | Light purple fills |
| `--ivory` | #FBFAF7 | Page background |
| `--cream` | #F8F4EC | Alternate section background |
| `--ink` | #1C1726 | Main text |
| `--ink-60` | #5F5870 | Secondary text |
| `--teal-500` | #2AA7B4 | Rarely used. Avoid adding more |

Rules:
1. Base is **white / ivory / cream**. Mostly green, sometimes purple.
2. A section is **green OR purple OR white/cream**. Never green and purple inside the same section.
3. Coloured sections are **solid flat colour**.
4. **No gradients. No glassmorphism.** (`.glass` still exists in `globals.css` from an old version. Do not use it.)
5. **CTA buttons are always green** (`bg-[var(--green-500)]`, hover `--green-700`, white text, fully rounded).
6. No neon, no blue, no orange. This client is not on the agency's Midnight Magma palette.

### 3.2 Typography
- Headings: `font-display` (Fraunces). Body: Plus Jakarta Sans. Bangla: Hind Siliguri for both.
- On Bangla pages, `globals.css` switches off letter-spacing (it breaks Bangla conjuncts) and italics, and raises line height.
- Eyebrow style: `text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]`, all caps.

### 3.3 Content rules
- **Never show prices.** No price tiers either. Every options block ends with "the doctor decides after a check-up".
- **Never invent** reviews, numbers, credentials, before/after cases or clinic facts. Placeholders stay visibly dashed until the clinic sends the real thing.
- Reviews and reels shown on a page must be **real** and must actually mention that treatment (`lib/reviews.ts`, `lib/reels.ts`).
- Bangla is written natively, short and spoken (example: "দাঁত নেই?"), not translated word for word. Treatment and brand names may stay in English.
- Images: natural Bangladeshi people, real skin. **No scary dental images**: no blood, no open sockets, no instruments near faces.

### 3.4 Responsive (mandatory)
Every page must work on iPhone, Android, laptop and desktop. Test at **375×812** and **1366×768** at minimum. No horizontal scroll on any page. Laptop sticky sections must fit inside 768 px of height.

---

## 4. Booking and CTAs

- There is **one booking point**: `/contact#book` (and `/bn/contact#book`).
- Every CTA on the site is built with `bookingLink(lang, topic?, details?)` from `lib/site.ts` and spreads `{...BOOKING_ATTRS}`.
  - It adds `?treatment=<service>` and `&notes=<ticked symptoms>`.
  - `BookingForm` reads these and pre-fills the form.
- **Never** link a CTA straight to WhatsApp.
- `BookingForm.tsx` fields: treatment (10 + "Not sure"), notes, name, BD phone (validated), preferred day (Fridays blocked, clinic closed), time of day (morning, afternoon, evening), preferred doctor (optional).
- **Today** the submit opens WhatsApp (`WHATSAPP` = 8801710077399) with the message written out. This is temporary.
- **Next:** replace only the `send()` function with a server call that saves to Supabase (§9). Keep the fields and every CTA as they are.

Clinic facts live in `lib/site.ts`: `PHONE`, `PHONE_2`, `WHATSAPP`, `FACEBOOK`, `GOOGLE_REVIEWS`, `MAP_EMBED`, `MAP_LINK`, `ADDRESS`, `HOURS`. They must move to the admin panel (§9).

---

## 5. Home page (`components/views/HomeView.tsx`)

Order and section colour (G = green, P = purple, W = white/cream):

| # | Component | Colour | What it does / animation |
|---|---|---|---|
| 1 | `Hero` | W | Photo anchored right. Intro: photo wipes in from the right, the headline rises word by word (`.split-word`), then the rest fades up. See-through header on home only. |
| 2 | `Doctors` | W | Circle-portrait specialist carousel. Swipe on phone, arrows on desktop. |
| 3 | `Lounge` | W | Five lounge spaces in an `AutoScroller` row (moves by itself, swipe/drag/arrows). |
| 4 | `MicroscopeZoom` | P | Microscope "eyepiece": a hard-edged `clip-path` circle on solid purple. Scroll zooms through 3 root-canal images (`public/zoom/1–3.jpg`). |
| 5 | `Services` | W | Infinite "Our Services" marquee (Lucide Sparkle) + expanding line list. No prices. |
| 6 | `Reviews` | W | Real Google reviews. |
| 7 | `Diastema` | W | Before/after drag slider: B&W "gap" underneath, colour "closed" on top. |
| 8 | `WhyUs` | W | Reasons block. |
| 9 | `Implant` | G | Implant photo on its own green (#8CA831); scroll moves the focus crown → abutment → fixture with `Callout` labels. |
| 10 | `ReelsSection` | W | Most-watched Facebook reels (Facebook's own player, lazy-loaded). |
| 11 | `Faq` | W | Accordion. |
| 12 | `Contact` | W | Address, phones, hours, map. |

Section colours for `Reviews`, `WhyUs`, `Faq` and `Contact` are set in `components/Extras.tsx` (all white/cream with green accents). Colour rhythm on Home: mostly white/cream, with the purple microscope block and the green implant block as the coloured breaks.

`SmoothScroll` wraps the page: Lenis is driven by GSAP's ticker so smooth scroll and every ScrollTrigger use one clock, and pins are re-measured after images and fonts load.

Global: `SiteHeader` (sticky; Services ▾, About ▾, Gallery, Reviews, Contact, green "Book appointment"; solid white bar on every page except home) and `SiteFooter` (green, follows the page language). Phones get a fixed bottom bar: Call + Book appointment.

---

## 6. Service pages (all 10 built)

### 6.1 Fixed section order (every service page)

| # | Section | Component |
|---|---|---|
| 1 | Photo hero | `ImageHero` (config in `SERVICE_EXTRAS[slug].hero`) |
| 2 | "Is this happening to you?" | `ServiceSymptoms` (`PAGES[slug]`) |
| 3 | ⭐ One hero interaction per page | one component per page (table below) |
| 4 | Options / materials (cards, no prices) | `ServiceOptions` (`SERVICE_EXTRAS[slug].options`) |
| 5 | FAQ (4 questions) | `ServiceFaq` (`SERVICE_EXTRAS[slug].faq`) |
| 6 | Real reviews + reels for this treatment | `ServiceProof` (`SERVICE_EXTRAS[slug].proof`) |
| 7 | Book band | `BookBand` (in `PageParts.tsx`) |

Assembly: `ServiceView` in `components/views/InnerViews.tsx`, with one line per page such as `{s.slug === "children" && <EruptionTimeline lang={lang} />}`.

### 6.2 Hero interaction per page

| Slug | Component | What it shows |
|---|---|---|
| fillings | `CavityClasses` | **The approved template.** G.V. Black classes I–V. Sticky section; per class an arrow draws to the cavity, then the photo wipes from "cavity" to "filled". |
| root-canal | `MicroscopeZoom` + `PainlessReveal` + `RootCanalTreatments` | Microscope zoom, a word-by-word scroll text reveal, and 6 treatments as looping code-drawn SVG animations. |
| crowns-bridges | `CrownSteps` | Crown vs Bridge, 4 steps each, on one code-drawn diagram. |
| dentures | `DentureChooser` | "How many teeth are missing?" Code-drawn lower arch, scroll pattern. |
| veneers-esthetic | `VeneerSlider` | 3 problems, arrow then wipe. |
| whitening | `WhiteningShade` | One smile, 4 steps, arrow then wipe to a lighter shade. |
| gum-care | `GumStates` | 3 gum conditions, arrow then wipe. |
| oral-surgery | `AftercareSteps` | "Not this / this" aftercare still lifes, arrow then wipe. No blood, no sockets. |
| children | `EruptionTimeline` | Baby teeth by age (6 stages). Code-drawn mouth; new teeth pop in. |
| dental-implants | `ImplantSteps` + `Implant` + `PainlessReveal` | 4-step X-ray style diagram, the home implant scroll, text reveal. |

### 6.3 The approved scroll pattern (do not change silently)

Built in `CavityClasses.tsx`, shared as `ScrollCompare.tsx` (props `{ lang, items, t, foot }`):

- **Laptop (≥768 px):** the section is `items × ~240vh` tall, with a `sticky top-0 h-[100svh]` frame inside. Scroll progress `p` goes 0..count.
  - In each item, 4–18 % of the way through, an SVG arrow draws from a label to the spot (`x`, `y` in %, label at `lx`, `ly`).
  - At 38–68 %, a `clip-path: inset()` wipe reveals the "after" photo, with a white divider line.
  - Left text cross-fades with a 24 px slide.
  - Tab buttons jump to an item with smooth scroll, and an `n / total` counter shows the position.
- **Phone:** `AutoScroller` swipe cards. Each card has a drag handle (pointer events, `touch-action: pan-y` so the page still scrolls).
- Spot coordinates come from `tools/compare_before_after.py`. Check them by eye when objects are removed between the two photos.
- Before/after images are two files: `<key>.jpg` and `<key>-after.jpg`, 16:9, made in Google Flow with an "edit" so the pixels line up.

### 6.4 Symptom block (`ServiceSymptoms`)
- Solid purple block. 4 cards rise in one by one. While nothing is ticked, a soft green highlight walks across them.
- Icons are Lucide with looping CSS animations (`symSpin`, `symPulse`, `symTilt`, `symBlink`).
- Ticking cards changes the message ("2 of 4 match"). The CTA carries the ticked symptoms into the booking form.

### 6.5 Photo hero (`ImageHero`)
- Full-screen photo with text on it.
- Config: `img`, `pos` and `posMobile` (CSS `object-position`, chosen so the face stays visible on a phone), `chipsDesktopOnly`, `alt`, and EN/BN copy (eyebrow, h, sub, chips, cta, scroll).
- The scroll hint bobs (`heroBob`).

---

## 7. Animation catalogue (use these on every new page)

Every new page must have UI animation. The client checks for it. List the animation for each section in the plan before building.

| Technique | Where it lives | How |
|---|---|---|
| Smooth scroll | `SmoothScroll.tsx` | Lenis on GSAP ticker; ScrollTrigger refresh after load |
| Word-by-word headline rise | `Hero.tsx`, `.split-word` in globals.css | GSAP stagger on spans inside overflow-hidden words |
| Photo wipe-in | `Hero.tsx` | GSAP `clip-path` from right |
| Sticky "arrow then wipe" | `ScrollCompare.tsx`, `CavityClasses.tsx` | scroll progress → SVG line length + `clip-path: inset()` |
| Before/after drag slider | `Diastema.tsx`, phone cards | pointer events on the photo |
| Scroll word reveal | `PainlessReveal.tsx` | each word lights up with scroll progress, green brush stroke |
| Microscope zoom | `MicroscopeZoom.tsx` | circular `clip-path` + scale on scroll |
| Pointer callouts | `Callout.tsx` | dot on target + white card with Lucide arrow |
| Code-drawn diagrams | `CrownSteps`, `ImplantSteps`, `DentureChooser`, `RootCanalTreatments`, `EruptionTimeline` | inline SVG; parts fade, draw or pop by step; looping SVG/CSS animations |
| Pop-in + pulse ring | `EruptionTimeline.tsx` | `etPop` (scale with overshoot), `etRing` (expanding ring), `etWait` (dashed outline breathing) |
| Auto-moving rows | `AutoScroller.tsx`, `Lounge`, `Services` marquee | timer + drag + arrows, pauses on touch |
| Card rise on scroll (pure CSS) | `MOTION_CSS` in `ServiceExtras.tsx` | `animation-timeline: view()`, cards and FAQ rows rise in; icon breathes; icon wobbles and card lifts on hover; opened FAQ answer slides down. Turned on per page with `motion: true` (Children only so far) |
| Symptom card motion | `ServiceSymptoms.tsx` | rise in, walking highlight, looping icon keyframes |
| Rotating badge | `Stamp.tsx` | CSS rotate (GPU transform only) |
| Hero scroll hint | `ImageHero.tsx` | `heroBob` |

Motion rules:
- Animate only `transform`, `opacity` and `clip-path`, never layout properties.
- Every animation respects `prefers-reduced-motion` (global rule in `globals.css`, plus local ones).
- Pins and sticky sections must not jump. Shadly has reported jerky transitions between pinned sections before. Re-test after every change.
- Never introduce gradients or glass for "effect".

---

## 8. Pending work

### 8.1 Content the clinic must send (do not invent)
| Page | Missing |
|---|---|
| Our Story | Real founding story, clinic or doctor photo (placeholders are dashed boxes) |
| Doctors | Photos of all 5 doctors (now initials). Roles/credentials are in `components/doctors-data.ts` |
| Gallery | Real clinic photos/videos (6 placeholder tiles) |
| Service pages | Real before/after cases if the clinic wants them shown (with patient consent) |

### 8.2 Clinical answers needed from Dr. Ruhan (general wording is live now)
- **Oral Surgery:** how long to bite on the gauze; cold compress for how many days; when normal food is OK; is wisdom tooth surgery routine; confirm the "first hour / 24 hours" step names.
- **Gum Care:** difference between Regular / Deep / Professional scaling; laser system name; how often to scale.
- **Whitening:** laser system name; session length; is it truly one session; top-ups.
- **Veneers:** what "360 / U Veneer" means; how long they last; real before/after.
- **Dentures:** option for 2–3 missing teeth; number of visits; how long they last; implant count for implant dentures; FAQ check.
- **Children:** age for the first check-up; is laser used for children; are fluoride varnish or sealants offered.

### 8.3 Pages still to build
Follow §3 (colours), §7 (animation) and the section rhythm of the existing pages. At minimum: brand colours, `PageHero` or `ImageHero`, green CTAs via `bookingLink`, animated sections, EN + BN.

1. **Blog** (`/blog`, `/blog/[slug]`, plus `/bn/...`)
   - List page: `PageHero`, category chips (the 10 services), card grid (cover image, title, 2-line excerpt, date, reading time). Cards rise in on scroll (`MOTION_CSS` pattern) and lift on hover.
   - Article page: cover photo hero, readable column (max ~68ch), headings, a green "Ask about this" CTA via `bookingLink(lang, <related service>)`, related service card, related posts row (`AutoScroller`).
   - Content comes from the admin panel (rich text, EN + BN, SEO fields). Add `generateMetadata`, `sitemap.xml`, `robots.txt`, and Article JSON-LD.
2. **Gallery**: masonry or grid with a lightbox, category filter (Clinic, Lounge, Team, Cases), images from Supabase Storage, fade/scale-in on scroll.
3. **Our Story**: fill with real content. Optional animated timeline (reuse the sticky pattern or a vertical line that draws on scroll).
4. **Doctors**: add photos, an individual profile modal or page per doctor, link "Book with this doctor" (pre-select the doctor in the form; add `?doctor=` support).
5. **Contact**: already has the form. Add a success state that confirms the saved booking (after §9), and keep the map.
6. **Privacy policy** and **Terms** pages (needed once the form stores personal data).

### 8.4 Technical to-dos
- `git init`, first commit, push to a private GitHub repo, connect to Vercel.
- Booking form: switch `send()` from WhatsApp to the Supabase API (§9.4).
- Real-device test on iPhone and Android: swipe cards, drag handles, reel playback. None of this has been tested on a real phone yet.
- Read every Bangla page once by eye.
- Remove the unused `.glass` class from `globals.css`.
- Oral Surgery page: the client noted it has less UI motion than he wants. He said "no change now"; ask before adding `motion: true` there or on other approved pages.
- Performance pass: images to WebP/AVIF via `next/image`, lazy-load below the fold, check Lighthouse on mobile.
- SEO pass: titles, descriptions, Open Graph per page and language, `hreflang` en/bn, `LocalBusiness`/`Dentist` JSON-LD with address and hours.

---

## 9. Admin panel (the developer's main job)

Goal: everything the site shows can be edited by the clinic without touching code, and booking requests are stored safely.

### 9.1 Stack
- **Supabase**: Postgres, Auth, Storage, Row Level Security.
- Admin lives **inside the same Next.js app** at `/admin`. Use Server Components and Server Actions (or Route Handlers) for writes.
- Validate all input with **Zod**. Use `@supabase/ssr` for cookie-based sessions.

### 9.2 What must become editable (one admin section each)

| Admin section | Replaces | Fields |
|---|---|---|
| Site settings | `lib/site.ts` constants | phones, WhatsApp, Facebook, Google reviews link, address EN/BN, address note, hours EN/BN, map embed/link, Friday-closed flag |
| Home sections | `Hero`, `WhyUs`, `Faq`, `Lounge`, `Services` text | per section: eyebrow, heading, text, image, order, visible on/off (EN + BN) |
| Services | `SERVICES` in `lib/site.ts` + `SERVICES_BN` in `lib/copy.ts` | slug, name, short, intro, cover image, treatment list (name + description), order (EN + BN) |
| Service hero | `SERVICE_EXTRAS[slug].hero` | image, object-position laptop + phone, alt, eyebrow, headline, sub, 3 chips, CTA text (EN + BN) |
| Symptoms | `PAGES[slug]` in `ServiceSymptoms.tsx` | 4 items (icon from a fixed Lucide list, animation name, EN, BN) + messages |
| Hero interaction content | data arrays at the top of each interaction component | per step: title, text, label text, before/after image, x/y/label position. Keep the animation code in components; only the data moves |
| Options | `SERVICE_EXTRAS[slug].options` | heading, foot, cards (icon, name, description, tags) EN + BN |
| FAQ | `SERVICE_EXTRAS[slug].faq` and home FAQ | question + answer EN + BN, order |
| Reviews | `lib/reviews.ts` | name, link, year, text, which services it relates to, show on home yes/no |
| Reels | `lib/reels.ts` | Facebook reel id, caption, topic (service), show on home yes/no |
| Doctors | `components/doctors-data.ts` | name, photo, role EN/BN, credentials, lead flag, order, bio |
| Gallery | placeholder tiles | image/video, category, caption, order |
| Blog | new | title, slug, excerpt, cover, body (rich text), category, related service, status draft/published, publish date, SEO title/description, EN + BN |
| Bookings | `BookingForm` | list, filter by status/date/treatment, change status, add internal note, export CSV |
| Users | new | invite staff, set role |

Rule: anything that is code (animations, SVG diagrams, layout) stays in components. Only text, images, numbers and on/off switches move to the database.

### 9.3 Suggested tables (all with `id uuid`, `created_at`, `updated_at`)
- `settings` (single row, key-value JSON is fine)
- `pages_sections` (page, section_key, order, visible, content_en jsonb, content_bn jsonb)
- `services` (slug unique, order, cover_url, name_en/bn, short_en/bn, intro_en/bn)
- `service_items` (service_id, order, name_en/bn, desc_en/bn)
- `service_extras` (service_id, hero jsonb, options jsonb, faq jsonb, symptoms jsonb, interaction jsonb, motion bool)
- `reviews`, `reels`, `doctors`, `gallery_items`
- `posts` (blog), `post_categories`
- `bookings` (treatment, notes, name, phone, day, time_slot, doctor_id null, lang, source_page, status `new|confirmed|done|cancelled`, staff_note)
- `profiles` (user_id → auth.users, role `owner|admin|editor|reception`)
- `audit_log` (user_id, action, table, row_id, diff jsonb, at)

Frontend reads published content with ISR (`revalidate`) or `revalidateTag` after an admin save, so pages stay fast.

### 9.4 Security (must-have)
1. **Auth:** Supabase Auth, email + password with strong passwords, or magic link. No public sign-up. The owner invites staff.
2. **Roles:** `owner` (everything + users), `admin` (all content + bookings), `editor` (content only, no bookings), `reception` (bookings only, read and update status). Check the role on the server for every action.
3. **RLS on every table.** Public `anon` may only `select` published content, and may only `insert` into `bookings` through a server route (better: no direct anon insert at all; insert from the server with validation).
4. **Never** ship the `service_role` key to the browser. Keep it in Vercel env vars, server-only.
5. `/admin` protected in `middleware.ts` (session check), and again in each Server Action. Return 404, not a login hint, to non-staff.
6. **Booking endpoint:** Zod validation (BD phone regex, lengths), rate limit per IP (e.g. Upstash or a Supabase table), honeypot field, optional Cloudflare Turnstile. Store only what the form asks for.
7. **Uploads:** Supabase Storage buckets `public-media` (site images) and `private` (nothing patient-related on public). Allow only jpg/png/webp/mp4, max size, and re-encode images. Rich text for blog must be sanitised (no raw HTML/script).
8. Security headers in `next.config.mjs`: CSP (allow Facebook reel and Google Maps iframes), `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy`, `Permissions-Policy`.
9. **Audit log** for every admin write. Daily database backups (Supabase plan) and a manual export button for bookings.
10. Patient data: bookings contain names and phone numbers. Show them only to `owner`, `admin`, `reception`. Add a retention rule (for example, delete or anonymise after 12 months) and mention it in the privacy policy.

### 9.5 Admin dashboard UI (same brand colours)
- Background `--ivory` #FBFAF7, cards white with `--ink`/10 border, radius 24 px, no gradients, no glass.
- Sidebar: solid **purple #5A409B** with white text; active item `--green-500` #93B03C pill. (Or white sidebar with green active pill. Never both colours inside one block.)
- Primary buttons: green #93B03C, hover #5E7524, white text. Destructive: dark ink outline + confirm dialog, never red-filled big buttons.
- Status chips: new = `--green-100` bg / `--green-700` text; confirmed = `--plum-100` / `--plum-700`; done = ink-60 grey; cancelled = ink with strike.
- Fonts: same three fonts. Bangla fields get Hind Siliguri.
- Every content editor shows **EN and BN side by side**, with a live preview link to the page.
- Image fields show the crop at laptop and phone positions (to set `pos` / `posMobile`).
- Dashboard home: new bookings today, bookings by treatment (bar), latest reviews, draft posts.
- Mobile friendly: reception will use it on a phone.

---

## 10. How new images are made (Google Flow)

- Tool: **Google Flow** (flow.google.com), model **Nano Banana Pro**, 1 output, project "One Lounge_Dr. Ruhan". Shadly owns the account; ask him for access.
- Each page folder in `04_images/` keeps the masters. Copy the final file to `03_website/public/<page>/`.
- Before/after pairs: generate the "before", then use Flow's **edit** on it to make the "after", so everything else stays pixel-matched. Then run `tools/compare_before_after.py` to find the spot for the arrow.
- Prompt lessons:
  - Keep prompts short and plain. Long clinical prompts trigger "unusual activity" or policy blocks.
  - **Children:** describe a family scene (parent + child), never the child's mouth or body. Fix framing with a second edit step. See `04_images/children/PROMPTS.md`.
  - Download at 1K (original); 2K upscale only when needed.
- Check every image: fingers, teeth, no instruments near faces, the face sits where the phone crop shows it.

---

## 11. Rules for any AI model working on this project

1. Read this file and `10_SERVICE_PAGE_PLAYBOOK.md` before writing code.
2. Write a plan in chat first (sections, copy, animation per section, images). Build only after Shadly approves.
3. Reuse existing components and patterns. Do not invent a new interaction style for a page without approval.
4. Colours only from §3.1. No gradients, no glass, CTAs green.
5. No prices. No invented facts, reviews or numbers.
6. English + Bangla for every string. Bangla written natively and short.
7. Test at 375×812 and 1366×768, check the console, check horizontal overflow, run `npx tsc --noEmit`.
8. Never push or deploy without Shadly saying so ("push koro").
9. Keep this file updated after every change.

---

## 12. Done vs pending (one-glance checklist)

**Done**
- [x] Next.js app, EN + BN routing, header, footer, phone bottom bar
- [x] Home page, 12 sections with animation
- [x] 10 service pages with photo hero, symptoms, hero interaction, options, FAQ, proof, book band
- [x] Reviews page (real reviews), Contact page with booking form (WhatsApp submit)
- [x] Brand tokens, fonts, reduced-motion support
- [x] Images for every service page (Flow), stored in `04_images` + `public`

**Pending**
- [ ] git repo, GitHub, Vercel
- [ ] Supabase project, schema, RLS, auth, roles
- [ ] Admin panel (§9) with brand UI
- [ ] Booking form → Supabase, reception view
- [ ] Blog (list + article), Gallery content, Our Story content, Doctor photos
- [ ] Privacy policy + Terms
- [ ] Dr. Ruhan's clinical answers (§8.2) put into the copy
- [ ] Real-phone test, Bangla read-through, performance and SEO pass
