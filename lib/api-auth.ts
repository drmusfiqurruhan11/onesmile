import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./security";

export async function requireAdminSession(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    return {
      authenticated: false,
      response: NextResponse.json({ error: "Unauthorized access. Please login." }, { status: 401 }),
    };
  }

  return {
    authenticated: true,
    session,
  };
}
