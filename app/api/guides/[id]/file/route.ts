import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  GUIDES_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  verifyGuideAccessToken,
  verifySessionToken,
} from "@/lib/security";
import {
  getDbFreebieGuideById,
  GUIDES_BUCKET_NAME,
  incrementDbFreebieGuideDownloads,
} from "@/lib/data/db";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";

export const runtime = "nodejs";

function sanitizeDownloadFilename(name: string): string {
  const cleaned = name
    .replace(/[^\w.\- ()]/g, "_")
    .replace(/_+/g, "_")
    .trim();
  if (!cleaned) return "one-smile-guide.pdf";
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const mode = req.nextUrl.searchParams.get("mode") === "download" ? "download" : "preview";

    // Zero-trust access check: require valid 7-day lead cookie OR admin session cookie
    const guideToken = req.cookies.get(GUIDES_COOKIE_NAME)?.value;
    const adminToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;

    const [guideSession, adminSession] = await Promise.all([
      verifyGuideAccessToken(guideToken),
      verifySessionToken(adminToken),
    ]);

    if (!guideSession && !adminSession) {
      return NextResponse.json(
        { error: "Please submit the short form first to access this guide." },
        { status: 401 }
      );
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    const rateCheck = checkRateLimit(`guide-file-${ip}`, 120, 10 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const guide = await getDbFreebieGuideById(id);
    if (!guide) {
      return NextResponse.json({ error: "Guide not found." }, { status: 404 });
    }

    // Non-admins can only view active guides
    if (!adminSession && !guide.is_active) {
      return NextResponse.json({ error: "This guide is currently unavailable." }, { status: 404 });
    }

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Storage service is not configured." },
        { status: 500 }
      );
    }

    const supabase = getSupabaseAdminClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Storage client unavailable." },
        { status: 500 }
      );
    }

    const { data: fileBlob, error: dlErr } = await supabase.storage
      .from(GUIDES_BUCKET_NAME)
      .download(guide.storage_path);

    if (dlErr || !fileBlob) {
      console.error("Private guide storage download error:", dlErr);
      return NextResponse.json({ error: "PDF file could not be loaded." }, { status: 404 });
    }

    // Increment download count only for real patient downloads
    if (mode === "download" && !adminSession && guide.id) {
      await incrementDbFreebieGuideDownloads(guide.id);
    }

    const arrayBuffer = await fileBlob.arrayBuffer();
    const safeFilename = sanitizeDownloadFilename(guide.original_filename || `${guide.title_en}.pdf`);
    const disposition = mode === "download" ? "attachment" : "inline";

    return new NextResponse(Buffer.from(arrayBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${safeFilename}"`,
        "Content-Length": String(arrayBuffer.byteLength),
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "SAMEORIGIN",
      },
    });
  } catch (error) {
    console.error("Guide file serve error:", error);
    return NextResponse.json({ error: "Failed to serve PDF file." }, { status: 500 });
  }
}
