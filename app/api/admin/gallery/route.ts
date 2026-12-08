import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { GalleryItemSchema } from "@/lib/validations";
import { getDbGallery, saveDbGalleryItem, deleteDbGalleryItem } from "@/lib/data/db";

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const gallery = await getDbGallery(true);
  return NextResponse.json({ success: true, gallery });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  try {
    const body = await req.json();
    const result = GalleryItemSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Validation error" },
        { status: 400 }
      );
    }

    const saved = await saveDbGalleryItem(result.data);
    return NextResponse.json({ success: true, item: saved });
  } catch (error) {
    console.error("Save gallery item error:", error);
    return NextResponse.json({ error: "Failed to save gallery item" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Gallery Item ID is required" }, { status: 400 });
  }

  await deleteDbGalleryItem(id);
  return NextResponse.json({ success: true, message: "Gallery item deleted successfully" });
}
