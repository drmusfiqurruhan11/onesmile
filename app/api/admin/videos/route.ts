import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { VideoSchema } from "@/lib/validations";
import { parseVideoUrl } from "@/lib/video-helpers";
import { getDbVideos, saveDbVideo, deleteDbVideo } from "@/lib/data/db";

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const videos = await getDbVideos(true);
  return NextResponse.json({ success: true, videos });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  try {
    const rawBody = await req.json();

    // Auto-parse and standardize the video link if passed in raw url field
    let platform = rawBody.platform;
    let video_id = rawBody.video_id;
    let original_url = rawBody.original_url || rawBody.url || "";
    let embed_url = rawBody.embed_url;

    if (original_url && (!embed_url || !video_id)) {
      const parsed = parseVideoUrl(original_url);
      if (!parsed.valid) {
        return NextResponse.json({ error: parsed.error || "Invalid video link format." }, { status: 400 });
      }
      platform = parsed.platform;
      video_id = parsed.videoId;
      original_url = parsed.originalUrl;
      embed_url = parsed.embedUrl;
    }

    const payload = {
      ...rawBody,
      platform,
      video_id,
      original_url,
      embed_url,
    };

    const result = VideoSchema.safeParse(payload);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Validation error" },
        { status: 400 }
      );
    }

    const saved = await saveDbVideo(result.data);
    return NextResponse.json({ success: true, video: saved });
  } catch (error) {
    console.error("Save video error:", error);
    return NextResponse.json({ error: "Failed to save video" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Video ID is required" }, { status: 400 });
  }

  await deleteDbVideo(id);
  return NextResponse.json({ success: true, message: "Video deleted successfully" });
}
