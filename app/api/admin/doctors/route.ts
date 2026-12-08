import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { DoctorSchema } from "@/lib/validations";
import { getDbDoctors, saveDbDoctor, deleteDbDoctor } from "@/lib/data/db";

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const doctors = await getDbDoctors(true);
  return NextResponse.json({ success: true, doctors });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  try {
    const body = await req.json();
    const result = DoctorSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Validation error" },
        { status: 400 }
      );
    }

    const saved = await saveDbDoctor(result.data);
    return NextResponse.json({ success: true, doctor: saved });
  } catch (error) {
    console.error("Save doctor error:", error);
    return NextResponse.json({ error: "Failed to save doctor" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Doctor ID or slug is required" }, { status: 400 });
  }

  await deleteDbDoctor(id);
  return NextResponse.json({ success: true, message: "Doctor deleted successfully" });
}
