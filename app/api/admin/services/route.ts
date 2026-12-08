import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { ServiceSchema } from "@/lib/validations";
import { getDbServices, saveDbService, deleteDbService } from "@/lib/data/db";

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const services = await getDbServices(true);
  return NextResponse.json({ success: true, services });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  try {
    const body = await req.json();
    const result = ServiceSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Validation error" },
        { status: 400 }
      );
    }

    const saved = await saveDbService(result.data);
    return NextResponse.json({ success: true, service: saved });
  } catch (error) {
    console.error("Save service error:", error);
    return NextResponse.json({ error: "Failed to save service" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Service ID or slug is required" }, { status: 400 });
  }

  await deleteDbService(id);
  return NextResponse.json({ success: true, message: "Service deleted successfully" });
}
