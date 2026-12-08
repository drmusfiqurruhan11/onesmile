"use client";

import { useEffect, useState } from "react";
import { Settings, Save, CheckCircle2, Loader2, MapPin, Phone, Clock, Globe } from "lucide-react";
import type { DbSiteSettings } from "@/lib/data/db";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<DbSiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState("");

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (data.settings) {
        setSettings(data.settings);
      }
    } catch (e) {
      console.error("Error fetching settings:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    setError("");
    setSavedSuccess(false);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update settings.");
        setSaving(false);
        return;
      }

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch {
      setError("Failed to communicate with server.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--green-500)]" />
      </div>
    );
  }

  if (!settings) return null;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--plum-700)] sm:text-3xl">
            Site Settings & Clinic Information
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-60)]">
            Update phone numbers, WhatsApp, chamber location, Google Map embed, and working hours.
          </p>
        </div>
      </div>

      {savedSuccess && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Settings updated successfully!
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm font-semibold text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Contact Numbers Section */}
        <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm md:p-8">
          <div className="flex items-center gap-3 border-b border-[var(--ink)]/10 pb-4">
            <Phone className="h-5 w-5 text-[var(--green-700)]" />
            <h2 className="font-bold text-lg text-[var(--ink)]">Contact Numbers & WhatsApp</h2>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Primary Phone</label>
              <input
                type="text"
                required
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Secondary Phone</label>
              <input
                type="text"
                value={settings.phone_2}
                onChange={(e) => setSettings({ ...settings, phone_2: e.target.value })}
                className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--ink)]">WhatsApp Number (Digits only)</label>
              <input
                type="text"
                required
                value={settings.whatsapp}
                onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                placeholder="8801710077399"
                className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Address & Hours */}
        <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm md:p-8">
          <div className="flex items-center gap-3 border-b border-[var(--ink)]/10 pb-4">
            <MapPin className="h-5 w-5 text-[var(--plum-700)]" />
            <h2 className="font-bold text-lg text-[var(--ink)]">Clinic Address & Chamber Hours</h2>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Chamber Full Address</label>
              <input
                type="text"
                required
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Address Note / Landmark</label>
                <input
                  type="text"
                  value={settings.address_note}
                  onChange={(e) => setSettings({ ...settings, address_note: e.target.value })}
                  placeholder="Opposite Zam Zam Tower"
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Hours (English)</label>
                <input
                  type="text"
                  required
                  value={settings.hours_en}
                  onChange={(e) => setSettings({ ...settings, hours_en: e.target.value })}
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Hours (Bangla)</label>
                <input
                  type="text"
                  required
                  value={settings.hours_bn}
                  onChange={(e) => setSettings({ ...settings, hours_bn: e.target.value })}
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Social Links & Google Maps */}
        <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm md:p-8">
          <div className="flex items-center gap-3 border-b border-[var(--ink)]/10 pb-4">
            <Globe className="h-5 w-5 text-teal-600" />
            <h2 className="font-bold text-lg text-[var(--ink)]">Social Media & Google Maps</h2>
          </div>

          <div className="mt-6 space-y-5">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Facebook Page URL</label>
                <input
                  type="url"
                  required
                  value={settings.facebook_url}
                  onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Google Maps Direct Link</label>
                <input
                  type="url"
                  value={settings.map_link}
                  onChange={(e) => setSettings({ ...settings, map_link: e.target.value })}
                  className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--ink)]">Google Maps Embed iframe URL</label>
              <textarea
                rows={3}
                value={settings.map_embed}
                onChange={(e) => setSettings({ ...settings, map_embed: e.target.value })}
                className="mt-1 w-full rounded-2xl border border-[var(--ink)]/15 px-4 py-2.5 text-xs font-mono"
              />
            </div>

            {/* Map Preview */}
            {settings.map_embed && (
              <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--ink)]/10">
                <iframe
                  src={settings.map_embed}
                  title="Google Map Preview"
                  loading="lazy"
                  className="h-48 w-full border-0"
                />
              </div>
            )}
          </div>
        </div>

        {/* Submit Button Bar */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-full bg-[var(--green-500)] px-8 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-[var(--green-700)] disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Site Settings
          </button>
        </div>
      </form>
    </div>
  );
}
