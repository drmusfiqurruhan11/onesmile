import type { Lang } from "./i18n";
import { COPY, SERVICES_BN } from "./copy";
// Site-wide data. Temporary local data — will move to Supabase (admin-editable).
// Services follow the clinic's own Treatment Menu PDF categories. NEVER add prices.

export const PHONE = "01710-077399";
export const PHONE_TEL = "+8801710077399";
export const PHONE_2 = "01970-077399";
export const WHATSAPP = "8801710077399";
export const FACEBOOK = "https://www.facebook.com/OneSmileDL/";
export const GOOGLE_REVIEWS =
  "https://www.google.com/search?q=one+smile+dental#lrd=0x3755c40eaaaaaaab:0x4a1402a5ba103823,1,,,,";
export const MAP_EMBED =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3648.4236741626796!2d90.3905518!3d23.8745907!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c40eaaaaaaab%3A0x4a1402a5ba103823!2sOne%20Smile%20Dental%20Lounge!5e0!3m2!1sen!2sbd!4v1793946094499!5m2!1sen!2sbd";
export const MAP_LINK = "https://www.google.com/maps/place/One+Smile+Dental+Lounge/@23.8745907,90.3905518,17z";
export const ADDRESS = "House #30 (3rd Floor, 3/B), Gareeb-E-Newaz Road, Sector 11, Uttara, Dhaka-1230";
export const HOURS = "Opens 10 AM · Closed on Friday";
export const ADDRESS_NOTE = "Opposite Zam Zam Tower";

/** Plain WhatsApp chat link (only for places that are literally labelled "WhatsApp", e.g. footer contacts). */
export const waLink = (topic?: string, lang: Lang = "en") =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(COPY[lang].wa(topic))}`;

/* ─── THE ONE BOOKING DESTINATION ───────────────────────────────────────────────
   Every "Book / Ask / Send" CTA on the site goes through bookingLink + BOOKING_ATTRS.
   Every CTA goes to the site's own booking point: the Contact page (#book). It never jumps
   straight to WhatsApp. When a real booking system / form is built there, only this block changes.
   topic   = treatment name (service pages), details = extra lines (e.g. ticked symptoms). */
export const BOOKING_MODE = "page" as "whatsapp" | "page";
export const bookingLink = (lang: Lang = "en", topic?: string, details: string[] = []) => {
  if (BOOKING_MODE === "page") {
    const q = new URLSearchParams();
    if (topic) q.set("treatment", topic);
    if (details.length) q.set("notes", details.join("; "));
    return (lang === "bn" ? "/bn/contact" : "/contact") + (q.toString() ? "?" + q : "") + "#book";
  }
  const msg = COPY[lang].wa(topic) + (details.length ? "\n- " + details.join("\n- ") : "");
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
};
export const BOOKING_ATTRS = BOOKING_MODE === "page" ? {} : { target: "_blank", rel: "noopener" };


export type Treatment = { name: string; d: string };
export type Service = {
  slug: string;
  name: string;
  short: string;
  intro: string;
  img?: string;
  groups: { title?: string; items: Treatment[] }[];
};

export const SERVICES: Service[] = [
  {
    slug: "gum-care",
    name: "Oral Hygiene & Gum Care",
    short: "Professional cleaning and gum treatment.",
    intro: "Professional cleaning and periodontal care. The right level is chosen after we check your gums, deposits and clinical findings.",
    groups: [{ items: [
      { name: "Regular Scaling", d: "Routine professional removal of plaque, calculus and surface deposits." },
      { name: "Deep Scaling", d: "More thorough scaling for heavier deposits and gum inflammation." },
      { name: "Professional Scaling", d: "Comprehensive professional cleaning for more advanced needs." },
      { name: "Deep Curettage", d: "Deep cleaning of inflamed gum-pocket tissue, where needed." },
      { name: "Regular Polishing", d: "Smooths tooth surfaces after cleaning and lifts light stains." },
      { name: "Fluoride Polishing", d: "Polishing with fluoride support to protect enamel." },
      { name: "Gum Therapy", d: "Non-surgical gum treatment planned for your gum condition." },
      { name: "Laser Gum Therapy", d: "Laser-assisted gum treatment where clinically suitable." },
    ] }],
  },
  {
    slug: "veneers-esthetic",
    name: "Veneers & Esthetic Restorations",
    short: "Better colour, shape and smile, including diastema closure.",
    intro: "Smile-enhancing restorations that improve tooth colour, shape and contour, and close front-teeth gaps (diastema), while keeping your bite working well.",
    img: "/services/05_cosmetic.jpg",
    groups: [{ items: [
      { name: "Composite Veneer", d: "Tooth-coloured resin veneer shaped directly on the tooth." },
      { name: "E.max Veneer", d: "Ceramic veneer for the most natural-looking front teeth." },
      { name: "360 Veneer", d: "A full-wrap veneer option, chosen case by case." },
      { name: "U Veneer", d: "A veneer option finalised after your assessment." },
      { name: "Esthetic Restoration", d: "Advanced tooth-coloured restoration focused on natural form." },
      { name: "Laser Cosmetic Filling", d: "Tooth-coloured filling with a laser-assisted workflow where suitable." },
      { name: "Midline Diastema Correction", d: "Closing the gap between the front teeth with veneers or composite." },
    ] }],
  },
  {
    slug: "fillings",
    name: "Composite Filling & Restoration",
    short: "Tooth-coloured fillings for every type of cavity.",
    intro: "Tooth-coloured fillings chosen by where the cavity is and the material that suits you best: Japanese, Korean or USA composites, glass ionomer and light-cure options.",
    groups: [
      { title: "Composite fillings by cavity class", items: [
        { name: "Class I", d: "Biting-surface pits and grooves, usually on back teeth." },
        { name: "Class II", d: "Surfaces between back teeth." },
        { name: "Class III", d: "Side surface of a front tooth, without the biting edge." },
        { name: "Class IV", d: "Front tooth involving the biting edge or a corner." },
        { name: "Class V", d: "Near the gumline of the tooth." },
        { name: "High-Strength Composite", d: "Extra-strong composite for heavy-bite areas." },
      ] },
      { title: "Other fillings", items: [
        { name: "GI Filling", d: "Glass ionomer filling for selected cases." },
        { name: "Light-Cure GI", d: "Light-cured glass ionomer restoration." },
        { name: "Light-Cure Composite Filling", d: "Tooth-coloured resin hardened with a curing light." },
      ] },
    ],
  },
  {
    slug: "root-canal",
    name: "Root Canal & Microscope Endodontics",
    short: "Save the tooth, under up to 20× magnification.",
    intro: "Root canal treatment removes infection from inside the tooth, cleans the canals and seals them, so you keep your own tooth. Complex cases are treated under the dental microscope.",
    img: "/services/01_microscope.jpg",
    groups: [
      { title: "Root canal treatment", items: [
        { name: "Single, double or triple canal RCT", d: "Treatment planned for the number of canals in your tooth." },
        { name: "Complex (4+ canals)", d: "For teeth with extra or unusual canals." },
      ] },
      { title: "Advanced & microscope endodontics", items: [
        { name: "Advanced Endodontic Therapy", d: "Higher-complexity root canal, performed under magnification." },
        { name: "Re-RCT (front or back tooth)", d: "Redoing a root canal that was done before and failed." },
        { name: "Bypass + Re-Endodontic Treatment", d: "Managing blocked canals or broken instruments." },
        { name: "Apicoectomy + AET", d: "Root-end surgery combined with advanced endodontics, where needed." },
      ] },
    ],
  },
  {
    slug: "crowns-bridges",
    name: "Crowns, Bridges & Inlays",
    short: "Caps and bridges that protect and rebuild teeth.",
    intro: "Crowns, bridges, inlays and onlays protect, rebuild or replace damaged teeth. The material is chosen for strength, looks and your bite.",
    img: "/services/06_fullmouth.jpg",
    groups: [
      { title: "Porcelain-fused-to-metal crowns", items: [
        { name: "Regular PFM", d: "Porcelain-over-metal crown." },
        { name: "Japanese Verabond", d: "Porcelain-fused-to-metal crown with Verabond alloy." },
        { name: "American Rexillium", d: "Porcelain-fused-to-metal crown with Rexillium alloy." },
      ] },
      { title: "Metal-free crowns", items: [
        { name: "E.max (lithium disilicate)", d: "All-ceramic crown for the most natural look." },
        { name: "Multilayer Zirconia", d: "Strong zirconia with a natural shade transition." },
        { name: "Zirconia", d: "Strong, metal-free crown." },
        { name: "Temporary Crown", d: "Short-term crown while the final one is made." },
      ] },
      { title: "Bridges, inlays & onlays", items: [
        { name: "Bridge", d: "Replaces missing teeth by joining crowns on the teeth beside the gap." },
        { name: "Inlay", d: "Custom-made filling fitted inside the tooth." },
        { name: "Onlay", d: "Custom-made restoration covering part of the biting surface." },
      ] },
    ],
  },
  {
    slug: "children",
    name: "Children's Dentistry",
    short: "Gentle care for baby teeth and growing smiles.",
    intro: "Gentle dental care for children: saving baby teeth, protecting the permanent teeth coming in, and handling common childhood problems.",
    groups: [{ items: [
      { name: "Pulpectomy", d: "Full canal treatment for a baby tooth." },
      { name: "Pulpotomy", d: "Removes inflamed pulp at the top and keeps the healthy root pulp." },
      { name: "MTA", d: "Bio-material used in selected pulp and repair procedures." },
      { name: "Apexification / Apexogenesis", d: "Helps the root of a young permanent tooth finish growing." },
      { name: "Pulp Capping", d: "Protects a deep cavity so the nerve can be saved." },
      { name: "Laser Restoration", d: "Child-friendly laser-assisted filling where suitable." },
      { name: "Class I & II Fillings", d: "Tooth-coloured fillings for common back-tooth cavities." },
      { name: "ART Filling", d: "Minimally invasive filling with little or no drilling." },
      { name: "Temporary Filling", d: "Short-term seal before the final treatment." },
      { name: "Extraction", d: "Gentle removal of a baby tooth when needed." },
      { name: "Thumb-Sucking Management", d: "Assessment and guidance for a thumb-sucking habit. Free." },
      { name: "Mouth Ulcer Care", d: "Assessment and advice for common mouth ulcers. Free." },
    ] }],
  },
  {
    slug: "whitening",
    name: "Teeth Whitening",
    short: "Brighter teeth, safely, in a single visit.",
    intro: "Professional in-clinic whitening for a brighter, natural-looking smile, with cleaning and polishing first for the best result.",
    img: "/services/04_whitening.jpg",
    groups: [{ items: [
      { name: "Whitening Scaling", d: "Cleaning as part of your whitening plan." },
      { name: "Whitening Polishing", d: "Polishing to prepare the teeth for whitening." },
      { name: "Laser Whitening (single day)", d: "In-clinic laser whitening in one session." },
      { name: "Professional Laser Whitening", d: "Our complete professional whitening programme." },
      { name: "Follow-Up Whitening", d: "Top-up session to keep the shade." },
      { name: "Whitening Check-Up", d: "Review after whitening. Free." },
    ] }],
  },
  {
    slug: "dentures",
    name: "Dentures",
    short: "Removable teeth, from one tooth to a full arch.",
    intro: "Removable replacements for missing teeth, from a single tooth to a full upper or lower arch, including flexible and implant-supported options.",
    groups: [{ items: [
      { name: "Single-Unit Denture", d: "Removable replacement for one missing tooth." },
      { name: "Flexible Denture", d: "Comfortable, flexible removable denture." },
      { name: "Partial Denture (4+ teeth)", d: "Replaces more than four missing teeth." },
      { name: "Full Denture", d: "Complete upper or lower denture, regular or flexible." },
      { name: "Implant-Supported Denture", d: "A full denture locked onto implants, so it does not move." },
    ] }],
  },
  {
    slug: "dental-implants",
    name: "Dental Implants",
    short: "Fixed, natural-feeling replacement for missing teeth.",
    intro: "An implant replaces a missing tooth from the root up: a titanium implant in the jaw, an abutment, and a natural-looking crown on top.",
    img: "/services/03_implant.jpg",
    groups: [{ items: [
      { name: "Osstem Implant + Abutment + Crown", d: "Complete implant with the final crown." },
      { name: "Osstem Implant + Temporary + Abutment + Crown", d: "Includes a temporary tooth while you heal." },
      { name: "Nobel Biocare Implant", d: "Premium Swedish implant system." },
      { name: "Comprehensive Implant Package", d: "Implant, abutment, healing screw, bone graft and crown." },
    ] }],
  },
  {
    slug: "oral-surgery",
    name: "Oral Surgery & Tooth Extraction",
    short: "Safe, gentle tooth removal.",
    intro: "Safe, gentle removal of teeth that cannot be saved, with clear aftercare.",
    groups: [{ items: [
      { name: "Tooth Extraction", d: "Gentle removal of a tooth that cannot be saved." },
    ] }],
  },
];

export const svc = (slug: string) => SERVICES.find((s) => s.slug === slug)!;

export const NAV = [
  { label: "Services", href: "/services", children: SERVICES.map((s) => ({ label: s.name, href: `/services/${s.slug}` })) },
  { label: "About", href: "/our-story", children: [
    { label: "Our story & Dr. Ruhan", href: "/our-story" },
    { label: "Our doctors", href: "/doctors" },
  ] },
  { label: "Gallery", href: "/gallery" },
  { label: "Reviews", href: "/reviews" },
  { label: "Contact", href: "/contact" },
];

/** A service in the requested language (treatment names stay English). */
export const localService = (s: Service, lang: Lang): Service => {
  if (lang === "en") return s;
  const b = SERVICES_BN[s.slug];
  return { ...s, name: b.name, short: b.short, intro: b.intro, groups: s.groups.map((g, gi) => ({ title: b.groups[gi] ?? (g.title ? g.title : undefined), items: g.items.map((t, ti) => ({ name: t.name, d: b.d[gi]?.[ti] ?? t.d })) })) };
};
