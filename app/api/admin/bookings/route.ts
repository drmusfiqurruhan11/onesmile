import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { AppointmentStatusSchema } from "@/lib/validations";
import { getDbAppointments, updateDbAppointmentStatus } from "@/lib/data/db";

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const appointments = await getDbAppointments();
  return NextResponse.json({ success: true, appointments });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  try {
    const body = await req.json();
    const result = AppointmentStatusSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Validation error" },
        { status: 400 }
      );
    }

    const { id, status } = result.data;
    await updateDbAppointmentStatus(id, status);
    return NextResponse.json({ success: true, message: "Appointment status updated" });
  } catch (error) {
    console.error("Update appointment error:", error);
    return NextResponse.json({ error: "Failed to update appointment status" }, { status: 500 });
  }
}
