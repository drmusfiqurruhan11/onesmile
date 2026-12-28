import { NextRequest, NextResponse } from "next/server";
import { FreebieLeadSchema } from "@/lib/validations";
import {
  checkRateLimit,
  createGuideAccessToken,
  GUIDES_COOKIE_MAX_AGE_SEC,
  GUIDES_COOKIE_NAME,
  sanitizeString,
} from "@/lib/security";
import { createDbFreebieLead } from "@/lib/data/db";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    // Rate limit: 15 submissions per hour per IP
    const rateCheck = checkRateLimit(`guide-lead-${ip}`, 15, 60 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a bit and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = FreebieLeadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your details and try again." },
        { status: 400 }
      );
    }

    const leadData = {
      name: sanitizeString(parsed.data.name),
      phone: sanitizeString(parsed.data.phone),
      gender: sanitizeString(parsed.data.gender || ""),
      age: parsed.data.age,
      email: sanitizeString(parsed.data.email || ""),
      lang: parsed.data.lang || "en",
      ip_address: sanitizeString(ip).slice(0, 45),
    };

    const saved = await createDbFreebieLead(leadData);
    const token = await createGuideAccessToken(saved.id || `lead-${Date.now()}`, leadData.name);

    const redirectTo = leadData.lang === "bn" ? "/bn/free-guides/library" : "/free-guides/library";

    const res = NextResponse.json({
      success: true,
      redirectTo,
      message:
        leadData.lang === "bn"
          ? "ধন্যবাদ! আপনার ফ্রি গাইড লাইব্রেরি আনলক হয়েছে।"
          : "Thank you! Your free guide library is now unlocked.",
    });

    res.cookies.set(GUIDES_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: GUIDES_COOKIE_MAX_AGE_SEC,
    });

    return res;
  } catch (error) {
    console.error("Freebie lead submission error:", error);
    return NextResponse.json(
      { error: "Could not save your details right now. Please try again." },
      { status: 500 }
    );
  }
}
