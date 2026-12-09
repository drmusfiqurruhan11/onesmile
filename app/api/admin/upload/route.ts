import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/security";
import { optimizeToWebp } from "@/lib/image-optimizer";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";

export const runtime = "nodejs";

const ALLOWED_FOLDERS = new Set(["gallery", "services", "doctors", "general"]);
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB raw input limit
const BUCKET_NAME = "public-media";

async function ensurePublicMediaBucket() {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return null;

  const { data: buckets, error: listErr } = await supabase.storage.listBuckets();
  if (!listErr && buckets?.some((b) => b.name === BUCKET_NAME)) {
    return supabase;
  }

  await supabase.storage.createBucket(BUCKET_NAME, {
    public: true,
    fileSizeLimit: 10 * 1024 * 1024,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "video/mp4"],
  });

  return supabase;
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated || !auth.session) {
    return auth.response || NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rateCheck = checkRateLimit(
    `upload-${auth.session.email || "admin"}`,
    60,
    10 * 60 * 1000
  );
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: "Too many uploads. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  try {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Supabase service role storage is not configured." },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const rawFolder = String(formData.get("folder") || "general")
      .trim()
      .toLowerCase();
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "general";

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "Uploaded file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the maximum 20 MB upload size." },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);

    // Doctor portraits/chamber photos use 1400px max dimension for crisp high-DPI display
    const maxDimension = folder === "doctors" ? 1400 : 1800;
    const optimized = await optimizeToWebp(inputBuffer, { maxDimension });

    const supabase = await ensurePublicMediaBucket();
    if (!supabase) {
      return NextResponse.json(
        { error: "Could not initialize Supabase Storage client." },
        { status: 500 }
      );
    }

    const safeFileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.webp`;
    const storagePath = `${folder}/${safeFileName}`;

    const { error: uploadErr } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, optimized.buffer, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadErr) {
      console.error("Supabase storage upload error:", uploadErr);
      return NextResponse.json(
        { error: `Storage upload failed: ${uploadErr.message}` },
        { status: 500 }
      );
    }

    const { data: pub } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(storagePath);

    return NextResponse.json({
      success: true,
      url: pub.publicUrl,
      path: storagePath,
      folder,
      format: optimized.format,
      width: optimized.width,
      height: optimized.height,
      sizeBytes: optimized.sizeBytes,
      originalBytes: optimized.originalBytes,
      qualityUsed: optimized.qualityUsed,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Image processing failed.";
    console.error("Upload API error:", error);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
