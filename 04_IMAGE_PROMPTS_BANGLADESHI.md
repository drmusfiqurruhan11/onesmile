# One Smile — Image Prompts v2 (2026-11-04)
Brand colours sampled from the client's own social post: **Green #93B03C** · **Purple #5A409B** · White base.
Site rules: no gradients, no glassmorphism, solid flat colour sections. Images must therefore also be clean and flat-backed.
All people = **100% natural Bangladeshi women**.

## HOW TO MAKE THE IMAGES: step by step
**Tool:** Google Gemini (gemini.google.com → "Create image", Nano Banana). Best at realistic South Asian skin AND at editing one image without changing the rest (needed for diastema). ChatGPT image works too.
1. Open a **new chat** for each image.
2. Copy the **SHARED DNA** block → paste the image's own prompt after it → paste the **SHARED NEGATIVE** block → add the ratio, e.g. "Aspect ratio 16:9". Send.
3. Check: does she look Bangladeshi? Do the skin pores show? Are the teeth natural? Does the frame match the description? If not, reply in the same chat: "more natural skin texture, darker shyamla skin, less smooth" and regenerate.
4. Download the best one (full size). Rename exactly as in the table (e.g. `hero.jpg`).
5. Put it in the matching folder: `03_website/public/hero/`, `public/diastema/`, `public/zoom/`, `public/implant/`, and create `public/services/` and `public/reviews/`.
6. **Diastema after:** in the SAME chat as the before image, upload/keep the before image and send the #3 edit prompt. Never start a new chat for this.
7. **Zoom 1→4:** make #4 first if needed. Each new image must show what sits in the exact centre of the previous one.
8. Tell me "images rakhsi" and I'll wire and check them.
If a size can't be set: generate at the largest the tool allows with the correct ratio. Exact pixel size is not critical, the ratio is.

## Which image goes where

| # | File (save into `03_website/public/…`) | Section | Section colour | Size / ratio | Style |
|---|---|---|---|---|---|
| 1 | `hero/hero.jpg` | Hero (full-bleed) | Green | **3840×2160 (16:9)** + mobile crop **1440×2560 (9:16)** `hero/hero-mobile.jpg` | Colour, top-down |
| 2 | `diastema/before.jpg` | Diastema strip reveal | Green | **3840×2160 (16:9)** | B&W, close-up |
| 3 | `diastema/after.jpg` | Diastema strip reveal | Green | **3840×2160 (16:9)**, same frame as #2 | Colour, close-up |
| 4 | `zoom/1.jpg` | Microscope zoom L1 | Purple | **3840×2160 (16:9)** | Colour, clinical |
| 5 | `zoom/2.jpg` | Microscope zoom L2 | Purple | 3840×2160 | Macro |
| 6 | `zoom/3.jpg` | Microscope zoom L3 | Purple | 3840×2160 | Macro |
| 7 | `zoom/4.jpg` | Microscope zoom L4 | Purple | 3840×2160 | Macro |
| 8 | `implant/implant.png` | Implant camera move | Green | **2400×3600 (2:3)** | 3D render, solid green bg |
| 9 | `services/1-6.jpg` | Services list thumbnails | White | **1600×900 (16:9)** each | Colour, B&W optional |
| 10 | `reviews/1-3.jpg` | Reviews avatars (decorative only) | White | **800×800 (1:1)** | Colour portrait |

---
## SHARED DNA (paste at the start of every people prompt)
> Hyper-realistic editorial photograph of a real Bangladeshi woman, age 26–30, authentic Bengali facial features, warm wheatish-brown (shyamla) skin with clearly visible pores, fine vellus hair, natural skin texture and slight unevenness, one tiny faded acne mark on the cheek, soft baby hairs at the hairline, deep dark-brown almond eyes with natural catchlights, natural Bengali nose with a tiny gold nose stud, thick natural black hair, healthy natural teeth with slight natural variation in shape and shade, genuine relaxed smile that reaches the eyes. Full-frame camera, 85mm prime lens, f/2.8, soft large diffused window light, true-to-life skin tones, high-end skincare-campaign realism, ultra-detailed, 8k.

## SHARED NEGATIVE (paste at the end)
> no beauty filter, no airbrushing, no plastic or waxy skin, no doll face, no skin whitening, no Western, Arab or East-Asian features, no heavy makeup, no glossy lips, no fake veneer teeth, no extra or distorted teeth, no blood, no dental instruments in mouth, no gradient background, no text, no watermark, no logo

---
## 1. HERO, `hero/hero.jpg` (16:9) + `hero/hero-mobile.jpg` (9:16)
> [SHARED DNA] She lies on her back on crisp plain white cotton sheets, camera shooting **straight down from directly above (top-down)**. Her face sits in the **right half** of the frame (mobile version: lower half), head slightly tilted, laughing softly with a wide natural smile and eyes gently squinting with joy, one hand resting lightly near her jaw. She wears a soft knit sweater in **solid leaf green (#93B03C)** gathered around her neck and shoulders. Hair fans out naturally on the white sheet. **Left half of the frame (mobile: top half) is clean plain white sheet** with no objects, for headline text. Bright, airy, calm, premium. [SHARED NEGATIVE]

## 2. DIASTEMA BEFORE, `diastema/before.jpg` (16:9)
> [SHARED DNA] **Black-and-white** fine-art close-up, frame from the tip of the nose to the chin, camera straight on and very slightly above, gentle broad smile showing the upper front teeth with a **clearly visible natural midline diastema: a 2–3 mm gap between the two upper central incisors**. Natural unpainted lips, visible lip lines, fine skin texture on the upper lip and chin. Plain white background, soft even studio light, rich silver tones, high micro-contrast, medium-format look. Mouth exactly at the vertical centre of the frame. [SHARED NEGATIVE]

## 3. DIASTEMA AFTER, `diastema/after.jpg`
⚠ Do NOT generate a new image. EDIT image #2 (same seed / inpaint / "edit image"):
> Same photo, identical pose, crop, lighting and skin. Only change: close the gap between the two upper front teeth naturally, matching tooth shape, size and shade of the neighbouring teeth. Render in **full natural colour**: warm shyamla skin, natural pink-brown lips, natural ivory teeth. Everything else pixel-identical.

## 4–7. MICROSCOPE ZOOM (purple section), each = exact CENTRE of the previous
Same colour grade on all four: clean, bright, neutral-white, crisp. No blood anywhere.
**zoom/1.jpg**
> Hyper-realistic photo of a modern minimalist dental lounge with pure white walls and a white dental chair. A real Bangladeshi woman patient (age ~30, natural shyamla skin, black hair tied back) reclines calmly with eyes closed and a relaxed expression. A white dental operating microscope arm hangs above, angled down at her mouth. Soft daylight, clean, calm, premium. Her mouth sits at the **exact centre** of the frame. 16:9. [SHARED NEGATIVE]
**zoom/2.jpg**
> Top-down photo through a dental operating microscope: a single healthy lower molar isolated with a plain white rubber dam, clean and dry, bright circular ring light, clinical yet beautiful, the tooth's biting surface at the **exact centre**, photoreal macro, 16:9, no blood.
**zoom/3.jpg**
> Extreme macro through a dental operating microscope: opened access cavity of a lower molar showing four tiny canal openings on clean ivory dentin, soft circular ring light, scientific precision, one canal opening at the **exact centre**, photoreal, 16:9, no blood.
**zoom/4.jpg**
> Ultra macro through a dental operating microscope: a single root canal opening neatly sealed with pink gutta-percha, crisp clean dentin texture, soft ring light, scientific and calm, photoreal, 16:9, no blood.

## 8. IMPLANT, `implant/implant.png` (2:3, 2400×3600)
> Studio product render of a single dental implant standing perfectly vertical and centred: glossy natural-ivory ceramic molar crown at the top (top 35% of frame), polished silver titanium abutment in the middle (35–55%), threaded titanium fixture screw at the bottom (55–90%). **Solid flat leaf-green background #93B03C, no gradient, no vignette.** Soft studio key light from top-left, subtle white rim light, crisp metal reflections, ultra-detailed, 8k, no text.

## 9. SERVICES thumbnails, `services/1.jpg … 6.jpg` (16:9, 1600×900), plain white background, calm
1. Microscope root canal: *Close-up of a dentist's gloved hands adjusting a white dental microscope, white clinic, soft light.*
2. Diastema correction: *[SHARED DNA] close-up confident smile with perfectly closed front teeth, plain white background.*
3. Dental implant: *Same implant as #8 lying on its side on a plain white surface.*
4. Laser whitening: *[SHARED DNA] close-up bright natural smile, plain white background, fresh daylight.*
5. Cosmetic restoration: *[SHARED DNA] side-profile smile, plain white background.*
6. Full mouth rehabilitation: *[SHARED DNA] age 55, grey-streaked hair, cotton saree, warm happy smile, plain white background.*
(Each people prompt ends with [SHARED NEGATIVE].)

## 10. REVIEW avatars, `reviews/1-3.jpg` (1:1, 800×800)
> [SHARED DNA] Head-and-shoulders portrait, plain white background, soft daylight, relaxed smile. #1 age 27 in a salwar kameez with orna, #2 age 38 in a cotton saree, #3 age 52 in a simple blouse with grey-streaked hair. [SHARED NEGATIVE]
⚠ Decorative only, never beside a real patient's name or review.

## Lounge photos
Use **real chamber photos** from the client (reception, microscope room, treatment room, sterilisation, consultation), shot in landscape 16:9, minimum 2400px wide, daylight on, room tidy.
