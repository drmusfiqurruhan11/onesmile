import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { FreebieGuideSchema } from "@/lib/validations";
import { sanitizeString } from "@/lib/security";
import {
  deleteDbFreebieGuide,
  getDbFreebieGuides,
  GUIDES_BUCKET_NAME,
  saveDbFreebieGuide,
} from "@/lib/data/db";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";

async function removeStorageFile(storagePath?: string) {
  if (!storagePath || !isSupabaseAdminConfigured()) return;
  try {
    const supabase = getSupabaseAdminClient();
    if (!supabase) return;
    await supabase.storage.from(GUIDES_BUCKET_NAME).remove([storagePath]);
  } catch (e) {
    console.warn("Could not clean up old guide storage file:", e);
  }
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const guides = await getDbFreebieGuides(true);
  return NextResponse.json({ success: true, guides });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  try {
    const body = await req.json();
    const parsed = FreebieGuideSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 400 }
      );
    }

    const cleanGuide = {
      id: parsed.data.id,
      title_en: sanitizeString(parsed.data.title_en),
      title_bn: sanitizeString(parsed.data.title_bn),
      description_en: sanitizeString(parsed.data.description_en),
      description_bn: sanitizeString(parsed.data.description_bn),
      category: parsed.data.category,
      storage_path: parsed.data.storage_path,
      original_filename: sanitizeString(parsed.data.original_filename),
      file_size_bytes: parsed.data.file_size_bytes,
      page_count: parsed.data.page_count ?? null,
      order_index: parsed.data.order_index,
      is_active: parsed.data.is_active,
    };

    const { saved, previousStoragePath } = await saveDbFreebieGuide(cleanGuide);

    if (previousStoragePath) {
      await removeStorageFile(previousStoragePath);
    }

    return NextResponse.json({ success: true, guide: saved });
  } catch (error) {
    console.error("Save freebie guide error:", error);
    const msg = error instanceof Error ? error.message : "Failed to save guide.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Guide ID is required." }, { status: 400 });
    }

    const { storagePath } = await deleteDbFreebieGuide(id);
    if (storagePath) {
      await removeStorageFile(storagePath);
    }

    return NextResponse.json({ success: true, message: "Guide deleted successfully." });
  } catch (error) {
    console.error("Delete freebie guide error:", error);
    return NextResponse.json({ error: "Failed to delete guide." }, { status: 500 });
  }
}
