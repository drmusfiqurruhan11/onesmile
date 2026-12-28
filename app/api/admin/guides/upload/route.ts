import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { checkRateLimit, isValidPdfBuffer } from "@/lib/security";
import { GUIDES_BUCKET_NAME } from "@/lib/data/db";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";

export const runtime = "nodejs";

const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB

async function ensurePrivateGuidesBucket() {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return null;

  const { data: buckets, error: listErr } = await supabase.storage.listBuckets();
  if (!listErr && buckets?.some((b) => b.name === GUIDES_BUCKET_NAME)) {
    return supabase;
  }

  await supabase.storage.createBucket(GUIDES_BUCKET_NAME, {
    public: false,
    fileSizeLimit: MAX_PDF_BYTES,
    allowedMimeTypes: ["application/pdf"],
  });

  return supabase;
}

function estimatePdfPages(buffer: Buffer): number | null {
  try {
    const content = buffer.toString("latin1");
    const matches = content.match(/\/Type\s*\/Page\b/g);
    if (!matches || matches.length === 0) return null;
    // Exclude /Pages nodes just in case regex overlaps (word boundary already helps)
    return Math.min(matches.length, 500);
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated || !auth.session) {
    return auth.response || NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rateCheck = checkRateLimit(
    `guide-upload-${auth.session.email || "admin"}`,
    40,
    10 * 60 * 1000
  );
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: "Too many PDF uploads. Please wait a few minutes." },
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

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Please select a PDF file." }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
    }

    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        { error: "PDF file exceeds the 20 MB maximum size." },
        { status: 413 }
      );
    }

    const lowerName = (file.name || "").toLowerCase();
    if (!lowerName.endsWith(".pdf") && file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files (.pdf) are allowed." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!isValidPdfBuffer(buffer)) {
      return NextResponse.json(
        { error: "Invalid PDF file signature. Please upload a real PDF document." },
        { status: 400 }
      );
    }

    const supabase = await ensurePrivateGuidesBucket();
    if (!supabase) {
      return NextResponse.json(
        { error: "Could not initialize private storage client." },
        { status: 500 }
      );
    }

    const safeFileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.pdf`;
    const storagePath = `guides/${safeFileName}`;

    const { error: uploadErr } = await supabase.storage
      .from(GUIDES_BUCKET_NAME)
      .upload(storagePath, buffer, {
        contentType: "application/pdf",
        cacheControl: "private, no-store",
        upsert: false,
      });

    if (uploadErr) {
      console.error("Private PDF upload error:", uploadErr);
      return NextResponse.json(
        { error: `Storage upload failed: ${uploadErr.message}` },
        { status: 500 }
      );
    }

    const pageCount = estimatePdfPages(buffer);

    return NextResponse.json({
      success: true,
      storage_path: storagePath,
      original_filename: file.name || "guide.pdf",
      file_size_bytes: buffer.byteLength,
      page_count: pageCount,
    });
  } catch (error) {
    console.error("Guide upload API error:", error);
    return NextResponse.json({ error: "PDF upload failed." }, { status: 500 });
  }
}
