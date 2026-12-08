import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { getDbGallery } from "@/lib/data/db";

export const runtime = "nodejs";

const BUCKET_NAME = "public-media";
const STORAGE_FOLDERS = ["gallery", "services", "doctors", "general"];
const SAFE_PATH_RE = /^(gallery|services|doctors|general)\/[a-zA-Z0-9._-]+$/;

export interface MediaAssetItem {
  id: string;
  url: string;
  name: string;
  source: "uploaded" | "gallery" | "site";
  folder: string;
  sizeBytes?: number;
  createdAt?: string;
  storagePath?: string;
}

function listLocalPublicAssets(): MediaAssetItem[] {
  const publicDir = path.resolve(process.cwd(), "public");
  const results: MediaAssetItem[] = [];
  const allowedExt = new Set([".jpg", ".jpeg", ".png", ".webp"]);

  function walk(dir: string, relBase: string) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const abs = path.join(dir, entry.name);
      const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (entry.name === "brand") continue;
        walk(abs, rel);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (allowedExt.has(ext)) {
          const stat = fs.statSync(abs);
          results.push({
            id: `site-${rel}`,
            url: `/${rel}`,
            name: rel,
            source: "site",
            folder: rel.split("/")[0] || "public",
            sizeBytes: stat.size,
          });
        }
      }
    }
  }

  try {
    walk(publicDir, "");
  } catch (e) {
    console.warn("Could not list local public assets:", e);
  }
  return results;
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  try {
    const uploaded: MediaAssetItem[] = [];
    const galleryAssets: MediaAssetItem[] = [];

    if (isSupabaseAdminConfigured()) {
      const supabase = getSupabaseAdminClient();
      if (supabase) {
        const folderResults = await Promise.all(
          STORAGE_FOLDERS.map(async (folder) => {
            const { data, error } = await supabase.storage
              .from(BUCKET_NAME)
              .list(folder, {
                limit: 100,
                sortBy: { column: "created_at", order: "desc" },
              });
            if (error || !data) return [];
            return data
              .filter((f) => f.name && !f.name.startsWith("."))
              .map((f) => {
                const storagePath = `${folder}/${f.name}`;
                const { data: pub } = supabase.storage
                  .from(BUCKET_NAME)
                  .getPublicUrl(storagePath);
                return {
                  id: f.id || storagePath,
                  url: pub.publicUrl,
                  name: f.name,
                  source: "uploaded" as const,
                  folder,
                  sizeBytes: (f.metadata as { size?: number } | null)?.size,
                  createdAt: f.created_at || undefined,
                  storagePath,
                };
              });
          })
        );

        for (const list of folderResults) {
          uploaded.push(...list);
        }
      }
    }

    const dbGallery = await getDbGallery(true);
    for (const g of dbGallery) {
      if (!g.image_url) continue;
      galleryAssets.push({
        id: `gal-${g.id || g.image_url}`,
        url: g.image_url,
        name: g.title_en || g.title_bn || g.image_url,
        source: "gallery",
        folder: g.category || "gallery",
      });
    }

    const siteAssets = listLocalPublicAssets();

    return NextResponse.json({
      success: true,
      uploaded,
      gallery: galleryAssets,
      site: siteAssets,
    });
  } catch (error) {
    console.error("Media list error:", error);
    return NextResponse.json(
      { error: "Failed to list media library." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminSession(req);
  if (!auth.authenticated) return auth.response;

  const { searchParams } = new URL(req.url);
  const storagePath = searchParams.get("path") || "";

  if (!SAFE_PATH_RE.test(storagePath) || storagePath.includes("..")) {
    return NextResponse.json(
      { error: "Invalid storage path." },
      { status: 400 }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Supabase Storage is not configured." },
      { status: 500 }
    );
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Storage client unavailable." },
      { status: 500 }
    );
  }

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([storagePath]);

  if (error) {
    return NextResponse.json(
      { error: `Failed to delete file: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Media file removed from storage.",
  });
}
