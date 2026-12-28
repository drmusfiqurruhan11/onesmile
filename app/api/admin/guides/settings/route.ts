import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { FreebieSettingsSchema } from "@/lib/validations";
import { sanitizeString } from "@/lib/security";
import { getDbFreebieSettings, updateDbFreebieSettings } from "@/lib/data/db";

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const settings = await getDbFreebieSettings();
  return NextResponse.json({ success: true, settings });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  try {
    const body = await req.json();
    const parsed = FreebieSettingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const saved = await updateDbFreebieSettings({
      is_popup_enabled: d.is_popup_enabled,
      is_mini_button_enabled: d.is_mini_button_enabled,
      scroll_trigger_percent: d.scroll_trigger_percent,
      popup_badge_en: sanitizeString(d.popup_badge_en),
      popup_badge_bn: sanitizeString(d.popup_badge_bn),
      popup_title_en: sanitizeString(d.popup_title_en),
      popup_title_bn: sanitizeString(d.popup_title_bn),
      popup_subtitle_en: sanitizeString(d.popup_subtitle_en),
      popup_subtitle_bn: sanitizeString(d.popup_subtitle_bn),
      popup_cta_en: sanitizeString(d.popup_cta_en),
      popup_cta_bn: sanitizeString(d.popup_cta_bn),
      form_title_en: sanitizeString(d.form_title_en),
      form_title_bn: sanitizeString(d.form_title_bn),
      form_subtitle_en: sanitizeString(d.form_subtitle_en),
      form_subtitle_bn: sanitizeString(d.form_subtitle_bn),
      library_title_en: sanitizeString(d.library_title_en),
      library_title_bn: sanitizeString(d.library_title_bn),
      library_subtitle_en: sanitizeString(d.library_subtitle_en),
      library_subtitle_bn: sanitizeString(d.library_subtitle_bn),
    });

    return NextResponse.json({ success: true, settings: saved });
  } catch (error) {
    console.error("Update freebie settings error:", error);
    const msg = error instanceof Error ? error.message : "Failed to save settings.";
    if (msg.includes("is_mini_button_enabled")) {
      return NextResponse.json(
        {
          error:
            "Please run supabase/migrations/20261228_free_guides_mini_btn.sql in Supabase SQL Editor to enable the mini gift button toggle.",
        },
        { status: 500 }
      );
    }
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
