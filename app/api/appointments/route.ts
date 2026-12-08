import { NextRequest, NextResponse } from "next/server";
import { AppointmentSchema } from "@/lib/validations";
import { checkRateLimit, sanitizeString } from "@/lib/security";
import { createDbAppointment } from "@/lib/data/db";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";

    // Rate limiting: max 10 appointments per hour per IP to prevent spam
    const rateCheck = checkRateLimit(`appointment-${ip}`, 10, 60 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait before submitting another booking." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const result = AppointmentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    // Sanitize user inputs
    const appointmentData = {
      patient_name: sanitizeString(result.data.patient_name),
      phone: sanitizeString(result.data.phone),
      treatment: sanitizeString(result.data.treatment),
      preferred_date: sanitizeString(result.data.preferred_date),
      preferred_time: sanitizeString(result.data.preferred_time),
      preferred_doctor: sanitizeString(result.data.preferred_doctor),
      notes: sanitizeString(result.data.notes),
    };

    const saved = await createDbAppointment(appointmentData);

    return NextResponse.json({
      success: true,
      message: "Appointment request received successfully.",
      appointment: saved,
    });
  } catch (error) {
    console.error("Create appointment error:", error);
    return NextResponse.json({ error: "Failed to process appointment." }, { status: 500 });
  }
}
