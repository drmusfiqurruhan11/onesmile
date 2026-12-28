import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { deleteDbFreebieLead, getDbFreebieLeads } from "@/lib/data/db";

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const leads = await getDbFreebieLeads();
  return NextResponse.json({ success: true, leads });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Lead ID is required." }, { status: 400 });
    }

    await deleteDbFreebieLead(id);
    return NextResponse.json({ success: true, message: "Lead deleted successfully." });
  } catch (error) {
    console.error("Delete freebie lead error:", error);
    return NextResponse.json({ error: "Failed to delete lead." }, { status: 500 });
  }
}
