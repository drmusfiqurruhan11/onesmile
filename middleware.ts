import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/security";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Initialize response
  let res = NextResponse.next();

  // Inject security headers
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "SAMEORIGIN");
  res.headers.set("X-XSS-Protection", "1; mode=block");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // Check if route is in /admin scope
  if (pathname.startsWith("/admin")) {
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(token);

    // If on /admin/login
    if (pathname === "/admin/login") {
      // If already logged in, redirect straight to /admin
      if (session) {
        return NextResponse.redirect(new URL("/admin", req.url));
      }
      return res;
    }

    // Protected /admin routes: if not authenticated, redirect to /admin/login
    if (!session) {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Check if route is in /api/admin scope
  if (pathname.startsWith("/api/admin")) {
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(token);
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Valid administrator session required." },
        { status: 401 }
      );
    }
  }

  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
