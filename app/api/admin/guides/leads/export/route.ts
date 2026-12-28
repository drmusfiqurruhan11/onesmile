import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { escapeCsvCell } from "@/lib/security";
import { getDbFreebieLeads } from "@/lib/data/db";

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const leads = await getDbFreebieLeads();
  const headers = ["Name", "Phone", "Gender", "Age", "Email", "Language", "Submitted At"];
  const rows = leads.map((lead) =>
    [
      lead.name,
      lead.phone,
      lead.gender || "",
      lead.age ?? "",
      lead.email || "",
      lead.lang || "en",
      lead.created_at || "",
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  // Prefix UTF-8 BOM so Excel renders Bangla characters cleanly
  const csv = `\uFEFF${headers.map(escapeCsvCell).join(",")}\r\n${rows.join("\r\n")}`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="onesmile-guide-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
