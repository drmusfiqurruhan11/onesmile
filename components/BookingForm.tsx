"use client";
import { useEffect, useState } from "react";
import { CalendarCheck, CheckCircle2 } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { SERVICES, WHATSAPP, localService } from "@/lib/site";
import { DOCTORS } from "./doctors-data";

/* The site's ONE booking point (every CTA lands here via bookingLink → /contact#book).
   Pre-fills treatment + notes from ?treatment=&notes=.
   SUBMIT (temporary, Shadly 2026-11-06): opens WhatsApp with everything written out.
   Later: swap send() for a Supabase insert — the fields and every CTA stay the same. */

const T = {
  en: {
    eyebrow: "BOOK YOUR VISIT", h: "Book an appointment", sub: "Fill this in and reception will confirm your time by phone.",
    treatment: "Treatment", notSure: "Not sure / general check-up", notes: "Symptoms or a note (optional)",
    name: "Your name", phone: "Phone number", day: "Preferred day", time: "Preferred time",
    times: ["Morning", "Afternoon", "Evening"], doctor: "Preferred doctor (optional)", any: "Any available doctor",
    send: "Send booking request", friday: "We are closed on Friday. Please pick another day.",
    badPhone: "Please enter a valid Bangladeshi mobile number.", need: "Please fill in your name and phone.",
    done: "Your request is ready in WhatsApp. Press send there, and reception will call you to confirm.",
    again: "Book another",
    msgHead: "Hello One Smile, I would like to book an appointment.",
    lbl: { t: "Treatment", n: "Name", p: "Phone", d: "Day", tm: "Time", doc: "Doctor", note: "Note" },
  },
  bn: {
    eyebrow: "ভিজিট বুক করুন", h: "অ্যাপয়েন্টমেন্ট নিন", sub: "ফর্মটি পূরণ করুন, রিসেপশন ফোন করে আপনার সময় নিশ্চিত করবে।",
    treatment: "চিকিৎসা", notSure: "নিশ্চিত নই / সাধারণ চেক-আপ", notes: "লক্ষণ বা কিছু বলার থাকলে (ঐচ্ছিক)",
    name: "আপনার নাম", phone: "ফোন নম্বর", day: "পছন্দের দিন", time: "পছন্দের সময়",
    times: ["সকাল", "দুপুর", "সন্ধ্যা"], doctor: "পছন্দের ডাক্তার (ঐচ্ছিক)", any: "যেকোনো ডাক্তার",
    send: "বুকিং অনুরোধ পাঠান", friday: "শুক্রবার চেম্বার বন্ধ থাকে। অন্য একটা দিন বেছে নিন।",
    badPhone: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন।", need: "নাম আর ফোন নম্বর দিন।",
    done: "আপনার অনুরোধ WhatsApp-এ তৈরি। সেখানে send চাপুন, রিসেপশন ফোন করে নিশ্চিত করবে।",
    again: "আরেকটি বুক করুন",
    msgHead: "আসসালামু আলাইকুম, আমি অ্যাপয়েন্টমেন্ট নিতে চাই।",
    lbl: { t: "চিকিৎসা", n: "নাম", p: "ফোন", d: "দিন", tm: "সময়", doc: "ডাক্তার", note: "নোট" },
  },
};

const field = "mt-2 w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-3 text-[var(--ink)] outline-none focus:border-[var(--green-500)] focus:ring-2 focus:ring-[var(--green-500)]/30";
const label = "text-sm font-semibold text-[var(--ink)]";

export default function BookingForm({ lang, doctors }: { lang: Lang; doctors?: { name: string }[] }) {
  const t = T[lang];
  const doctorOptions = doctors && doctors.length > 0 ? doctors : DOCTORS;
  const services = SERVICES.map((s) => localService(s, lang).name);
  const [f, setF] = useState({ treatment: "", notes: "", name: "", phone: "", day: "", time: "", doctor: "" });
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const today = new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);

  // Pre-fill from the CTA that brought the visitor here.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const tr = q.get("treatment") || "";
    const nt = q.get("notes") || "";
    setF((x) => ({ ...x, treatment: services.includes(tr) ? tr : tr ? tr : x.treatment, notes: nt ? nt.split("; ").map((l) => `• ${l}`).join("\n") : x.notes }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setErr(""); setF({ ...f, [k]: e.target.value }); };
  const isFriday = f.day ? new Date(f.day + "T12:00:00").getDay() === 5 : false;

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !f.phone.trim()) return setErr(t.need);
    if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(f.phone.replace(/[\s-]/g, ""))) return setErr(t.badPhone);
    if (isFriday) return setErr(t.friday);
    const L = t.lbl;
    const lines = [t.msgHead, "", `${L.t}: ${f.treatment || t.notSure}`, `${L.n}: ${f.name.trim()}`, `${L.p}: ${f.phone.trim()}`];
    if (f.day) lines.push(`${L.d}: ${f.day}`);
    if (f.time) lines.push(`${L.tm}: ${f.time}`);
    if (f.doctor) lines.push(`${L.doc}: ${f.doctor}`);
    if (f.notes.trim()) lines.push(`${L.note}:`, f.notes.trim());

    // Automatically persist the booking lead into Supabase / CMS database
    fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patient_name: f.name.trim(),
        phone: f.phone.trim(),
        treatment: f.treatment || "",
        preferred_date: f.day || "",
        preferred_time: f.time || "",
        preferred_doctor: f.doctor || "",
        notes: f.notes.trim(),
      }),
    }).catch((err) => console.warn("Background booking save error:", err));

    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    setSent(true);
  };

  return (
    <div className="rounded-[2rem] bg-[var(--green-100)] p-6 md:p-10">
      <p className="text-xs font-semibold tracking-[0.25em] text-[var(--green-700)]">{t.eyebrow}</p>
      <h2 className="font-display mt-3 text-3xl text-[var(--ink)] md:text-4xl">{t.h}</h2>
      <p className="mt-2 text-[var(--ink-60)]">{t.sub}</p>

      {sent ? (
        <div className="mt-8 rounded-2xl bg-white p-6">
          <CheckCircle2 className="h-8 w-8 text-[var(--green-500)]" />
          <p className="mt-3 text-lg font-semibold text-[var(--ink)]">{t.done}</p>
          <button type="button" onClick={() => setSent(false)} className="mt-4 text-sm font-semibold text-[var(--green-700)] underline-offset-4 hover:underline">{t.again}</button>
        </div>
      ) : (
        <form onSubmit={send} noValidate className="mt-8 grid gap-5 md:grid-cols-2">
          <label className="md:col-span-2"><span className={label}>{t.treatment}</span>
            <select value={f.treatment} onChange={set("treatment")} className={field}>
              <option value="">{t.notSure}</option>
              {f.treatment && !services.includes(f.treatment) && <option value={f.treatment}>{f.treatment}</option>}
              {services.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="md:col-span-2"><span className={label}>{t.notes}</span>
            <textarea value={f.notes} onChange={set("notes")} rows={3} className={field} />
          </label>
          <label><span className={label}>{t.name} *</span>
            <input value={f.name} onChange={set("name")} autoComplete="name" className={field} required />
          </label>
          <label><span className={label}>{t.phone} *</span>
            <input value={f.phone} onChange={set("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" className={field} required />
          </label>
          <label><span className={label}>{t.day}</span>
            <input value={f.day} onChange={set("day")} type="date" min={today} className={field} />
            {isFriday && <span className="mt-1 block text-sm text-[var(--plum-600)]">{t.friday}</span>}
          </label>
          <div><span className={label}>{t.time}</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {t.times.map((tm) => (
                <button key={tm} type="button" onClick={() => setF({ ...f, time: f.time === tm ? "" : tm })} aria-pressed={f.time === tm}
                  className={`rounded-2xl border px-3 py-3 text-sm font-semibold ${f.time === tm ? "border-[var(--green-500)] bg-[var(--green-500)] text-white" : "border-[var(--ink)]/15 bg-white text-[var(--ink)]"}`}>{tm}</button>
              ))}
            </div>
          </div>
          <label className="md:col-span-2"><span className={label}>{t.doctor}</span>
            <select value={f.doctor} onChange={set("doctor")} className={field}>
              <option value="">{t.any}</option>
              {doctorOptions.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
            </select>
          </label>
          {err && <p role="alert" className="text-sm font-semibold text-[var(--plum-600)] md:col-span-2">{err}</p>}
          <button type="submit" className="flex items-center justify-center gap-2 rounded-full bg-[var(--green-500)] px-6 py-4 font-semibold text-white hover:bg-[var(--green-700)] md:col-span-2">
            <CalendarCheck className="h-5 w-5" /> {t.send}
          </button>
        </form>
      )}
    </div>
  );
}
