// Temporary local data — will move to Supabase (admin-editable).
export const DOCTORS = [
  { name: "Dr. Md. Musfiqur Ruhan", initials: "MR", role: "Lead Dentist · Microscope Endodontics", creds: "BDS (SDC), FICD (USA), PGT (Japan), PGT (OMFS)", lead: true },
  { name: "Dr. Sara Rowshan", initials: "SR", role: "Implant & Children's Dentistry", creds: "BDS (DU), MPH (NSU), PGT (Surgery)" },
  { name: "Dr. Dil Afroz Diba", initials: "DD", role: "Conservative & Orthodontics", creds: "BDS (DU), PGT (Conservative, OMFS, Ortho)" },
  { name: "Dr. Muzahida Momotaj Naher Mumu", initials: "MM", role: "Endodontics & Oral Surgery", creds: "BDS (DU), PGT (Endo, BSMMU), PGT (OMFS)" },
  { name: "Dr. Momenin Shahria", initials: "MS", role: "General Dentistry", creds: "BDS (SDC)" },
  { name: "Dr. Susmita Bhowmik", initials: "SB", role: "Endodontics & Aesthetic Dentistry", creds: "BDS, PGT, Special Training on Endodontics & Aesthetic Dentistry" },
];

export const docSlug = (n: string) => n.replace(/^Dr\.\s*/, "").toLowerCase().replace(/[^a-z]+/g, "-").replace(/(^-|-$)/g, "");
