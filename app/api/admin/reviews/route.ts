import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { ReviewSchema } from "@/lib/validations";
import { getDbReviews, saveDbReview, deleteDbReview } from "@/lib/data/db";

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const reviews = await getDbReviews(true);
  return NextResponse.json({ success: true, reviews });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  try {
    const body = await req.json();
    const result = ReviewSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Validation error" },
        { status: 400 }
      );
    }

    const saved = await saveDbReview(result.data);
    return NextResponse.json({ success: true, review: saved });
  } catch (error) {
    console.error("Save review error:", error);
    return NextResponse.json({ error: "Failed to save review" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Review ID is required" }, { status: 400 });
  }

  await deleteDbReview(id);
  return NextResponse.json({ success: true, message: "Review deleted successfully" });
}
