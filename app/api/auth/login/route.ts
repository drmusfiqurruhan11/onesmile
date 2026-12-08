import { NextRequest, NextResponse } from "next/server";
import { LoginSchema } from "@/lib/validations";
import {
  checkRateLimit,
  createSessionToken,
  SESSION_COOKIE_NAME,
  timingSafeEqual,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";

    // 1. Rate Limiting Protection (Max 5 attempts per 15 minutes)
    const rateCheck = checkRateLimit(`login-${ip}`, 5, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please wait ${rateCheck.retryAfterSec} seconds before trying again.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const result = LoginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    const { email, password } = result.data;

    // Configured admin credentials
    const expectedEmail = process.env.ADMIN_EMAIL || "admin@onesmilebd.com";
    const expectedPassword = process.env.ADMIN_PASSWORD || "OneSmile@Admin2026!";

    // Timing-safe constant time comparison to mitigate timing attacks
    const emailMatch = timingSafeEqual(email.trim().toLowerCase(), expectedEmail.toLowerCase());
    const passMatch = timingSafeEqual(password.trim(), expectedPassword);

    if (!emailMatch || !passMatch) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    // Generate signed, tamper-proof session token
    const token = await createSessionToken(email, "admin");

    const res = NextResponse.json({
      success: true,
      message: "Authentication successful.",
      user: { email, role: "admin" },
    });

    // Set secure, HTTP-only cookie
    res.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return res;
  } catch (error) {
    console.error("Login route error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
