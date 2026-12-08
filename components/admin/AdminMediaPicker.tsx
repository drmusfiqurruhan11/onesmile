"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  Image as ImageIcon,
  FolderOpen,
  Trash2,
  X,
  Check,
  Loader2,
  Link as LinkIcon,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";

export type MediaFolder = "gallery" | "services" | "doctors" | "general";

interface MediaAssetItem {
  id: string;
  url: string;
  name: string;
  source: "uploaded" | "gallery" | "site";
  folder: string;
  sizeBytes?: number;
  createdAt?: string;
  storagePath?: string;
}

interface AdminMediaPickerProps {
  value: string;
  onChange: (url: string) => void;
  folder?: MediaFolder;
  label?: string;
  required?: boolean;
  allowClear?: boolean;
  onUploaded?: (meta: {
    originalName: string;
    sizeBytes: number;
    originalBytes: number;
    width: number;
    height: number;
  }) => void;
}

const CLIENT_PRESCALE_THRESHOLD = 3.5 * 1024 * 1024; // Keep serverless payload < 4.5 MB (Vercel limit)

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Safely pre-scales huge local images (> 3.5 MB, e.g. 15 MB DSLR PNG/JPG) on the client
 * before sending to /api/admin/upload so Vercel's 4.5 MB request body limit is never exceeded.
 * The backend sharp pipeline still performs authoritative magic-byte checks, EXIF stripping,
 * WebP conversion, and adaptive <= 200 KB (max 500 KB) optimization.
 */
async function prepareUploadFile(file: File): Promise<{ blob: Blob; filename: string; rawSize: number }> {
  const rawSize = file.size;
  if (file.size <= CLIENT_PRESCALE_THRESHOLD) {
    return { blob: file, filename: file.name, rawSize };
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        const maxDim = 2400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve({ blob: file, filename: file.name, rawSize });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (outBlob) => {
            URL.revokeObjectURL(objectUrl);
            if (outBlob && outBlob.size > 0) {
              resolve({ blob: outBlob, filename: file.name.replace(/\.[^.]+$/, ".webp"), rawSize });
            } else {
              resolve({ blob: file, filename: file.name, rawSize });
            }
          },
          "image/webp",
          0.9
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve({ blob: file, filename: file.name, rawSize });
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ blob: file, filename: file.name, rawSize });
    };

    img.src = objectUrl;
  });
}

export default function AdminMediaPicker({
  value,
  onChange,
  folder = "general",
  label = "Image",
  required = false,
  allowClear = false,
  onUploaded,
}: AdminMediaPickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSummary, setUploadSummary] = useState("");

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [activeTab, setActiveTab] = useState<"uploaded" | "gallery" | "site">("uploaded");
  const [searchQuery, setSearchQuery] = useState("");
  const [showManualUrl, setShowManualUrl] = useState(false);

  const [assets, setAssets] = useState<{
    uploaded: MediaAssetItem[];
    gallery: MediaAssetItem[];
    site: MediaAssetItem[];
  }>({ uploaded: [], gallery: [], site: [] });

  const fetchMediaLibrary = useCallback(async () => {
    setLoadingLibrary(true);
    try {
      const res = await fetch("/api/admin/media");
      const data = await res.json();
      if (res.ok && data.success) {
        const uploadedList: MediaAssetItem[] = data.uploaded || [];
        const galleryList: MediaAssetItem[] = data.gallery || [];
        const siteList: MediaAssetItem[] = data.site || [];
        setAssets({ uploaded: uploadedList, gallery: galleryList, site: siteList });
        if (uploadedList.length === 0 && galleryList.length > 0) {
          setActiveTab("gallery");
        } else if (uploadedList.length === 0 && galleryList.length === 0) {
          setActiveTab("site");
        }
      }
    } catch (e) {
      console.error("Failed to fetch media library:", e);
    } finally {
      setLoadingLibrary(false);
    }
  }, []);

  useEffect(() => {
    if (libraryOpen) {
      fetchMediaLibrary();
    }
  }, [libraryOpen, fetchMediaLibrary]);

  const handleFileUpload = async (file: File) => {
    setUploadError("");
    setUploadSummary("");

    if (!file.type.startsWith("image/") && !/\.(png|jpe?g|webp|gif|avif)$/i.test(file.name)) {
      setUploadError("Please select a valid image file (PNG, JPG, JPEG, WebP, GIF, or AVIF).");
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setUploadError("Image is too large. Please keep source files under 25 MB.");
      return;
    }

    setUploading(true);
    try {
      const prepared = await prepareUploadFile(file);
      const formData = new FormData();
      formData.append("file", prepared.blob, prepared.filename);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Upload failed.");
        return;
      }

      onChange(data.url);
      setUploadSummary(
        `Optimized to WebP: ${formatBytes(prepared.rawSize)} → ${formatBytes(data.sizeBytes)} (${data.width}×${data.height})`
      );

      onUploaded?.({
        originalName: file.name,
        sizeBytes: data.sizeBytes,
        originalBytes: prepared.rawSize,
        width: data.width,
        height: data.height,
      });

      if (libraryOpen) {
        fetchMediaLibrary();
      }
    } catch {
      setUploadError("Network error while uploading and optimizing image.");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDeleteUploaded = async (item: MediaAssetItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.storagePath) return;
    if (!confirm(`Delete "${item.name}" permanently from Supabase Storage?`)) return;

    try {
      const res = await fetch(`/api/admin/media?path=${encodeURIComponent(item.storagePath)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        if (value === item.url) onChange("");
        fetchMediaLibrary();
      }
    } catch (err) {
      console.error("Delete storage file failed:", err);
    }
  };

  const currentTabItems = assets[activeTab].filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return item.name.toLowerCase().includes(q) || item.folder.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-semibold uppercase text-[var(--ink)]">
          {label} {required && <span className="text-rose-600">*</span>}
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLibraryOpen((o) => !o)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              libraryOpen
                ? "border-[var(--plum-600)] bg-[var(--plum-100)] text-[var(--plum-700)]"
                : "border-[var(--ink)]/15 bg-white text-[var(--ink)] hover:bg-[var(--cream)]"
            }`}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            {libraryOpen ? "Close Media Library" : "Choose Existing Photo"}
          </button>

          <button
            type="button"
            onClick={() => setShowManualUrl((s) => !s)}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--ink)]/15 bg-white px-3 py-1 text-xs font-medium text-[var(--ink-60)] hover:bg-[var(--cream)]"
          >
            <LinkIcon className="h-3 w-3" />
            {showManualUrl ? "Hide URL" : "Paste URL"}
          </button>
        </div>
      </div>

      {/* Drag & Drop + Click Upload Dropzone */}
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDragging(false);
        }}
        onDrop={handleDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition ${
          dragging
            ? "border-[var(--green-500)] bg-[var(--green-100)]/60"
            : "border-[var(--ink)]/20 bg-[var(--ivory)] hover:border-[var(--green-500)] hover:bg-[var(--green-100)]/30"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFileUpload(f);
            e.target.value = "";
          }}
        />

        {uploading ? (
          <div className="flex flex-col items-center gap-2 py-2">
            <Loader2 className="h-7 w-7 animate-spin text-[var(--green-700)]" />
            <p className="text-xs font-semibold text-[var(--ink)]">
              Optimizing & converting to WebP (≤ 200 KB)...
            </p>
            <p className="text-[11px] text-[var(--ink-60)]">
              Stripping metadata & uploading securely to Supabase Storage
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--green-100)] text-[var(--green-700)]">
              <UploadCloud className="h-5 w-5" />
            </div>
            <p className="text-xs font-semibold text-[var(--ink)]">
              Drag & drop a photo here, or <span className="text-[var(--green-700)] underline">browse from device</span>
            </p>
            <p className="text-[11px] text-[var(--ink-60)]">
              Supports PNG, JPG, JPEG, WebP up to 20 MB · Auto-compressed to WebP (&lt; 200–500 KB)
            </p>
          </div>
        )}
      </div>

      {/* Feedback messages */}
      {uploadError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {uploadError}
        </div>
      )}

      {uploadSummary && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>{uploadSummary}</span>
        </div>
      )}

      {/* Optional Manual URL Input */}
      {showManualUrl && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or /services/01_microscope.jpg"
          className="w-full rounded-2xl border border-[var(--ink)]/15 bg-white px-4 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--green-500)]"
        />
      )}

      {/* Selected Image Preview */}
      {value && (
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--ink)]/10 bg-[var(--cream)] p-3">
          <img
            src={value}
            alt="Selected preview"
            className="h-16 w-20 shrink-0 rounded-xl bg-white object-cover shadow-sm"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/icon.png";
            }}
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--green-700)]">
              Selected Photo
            </p>
            <p className="truncate text-xs text-[var(--ink-60)]" title={value}>
              {value}
            </p>
          </div>
          {allowClear && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setUploadSummary("");
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--ink)]/15 bg-white px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              <X className="h-3.5 w-3.5" /> Remove
            </button>
          )}
        </div>
      )}

      {/* Media Library Drawer */}
      {libraryOpen && (
        <div className="rounded-2xl border border-[var(--plum-600)]/25 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ink)]/10 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: "uploaded", label: `Uploaded (${assets.uploaded.length})` },
                { key: "gallery", label: `Gallery (${assets.gallery.length})` },
                { key: "site", label: `Clinic Assets (${assets.site.length})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    activeTab === tab.key
                      ? "bg-[var(--plum-600)] text-white"
                      : "bg-[var(--cream)] text-[var(--ink)] hover:bg-[var(--plum-100)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-60)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter..."
                  className="w-36 rounded-full border border-[var(--ink)]/15 py-1 pl-8 pr-3 text-xs outline-none focus:border-[var(--green-500)]"
                />
              </div>
              <button
                type="button"
                onClick={fetchMediaLibrary}
                disabled={loadingLibrary}
                className="rounded-full border border-[var(--ink)]/15 p-1.5 text-[var(--ink-60)] hover:bg-[var(--cream)]"
                title="Refresh media list"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingLibrary ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {loadingLibrary ? (
            <div className="flex h-36 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[var(--green-500)]" />
            </div>
          ) : currentTabItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--ink-60)]">
              <ImageIcon className="mx-auto mb-2 h-6 w-6 opacity-40" />
              No photos found in this tab. Upload a photo above or check another tab.
            </div>
          ) : (
            <div className="mt-3 grid max-h-64 grid-cols-3 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-4 md:grid-cols-5">
              {currentTabItems.map((item) => {
                const selected = value === item.url;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      onChange(item.url);
                      setLibraryOpen(false);
                    }}
                    className={`group relative cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                      selected
                        ? "border-[var(--green-500)] ring-2 ring-[var(--green-500)]/30"
                        : "border-transparent hover:border-[var(--plum-600)]/50"
                    }`}
                  >
                    <div className="aspect-square w-full bg-[var(--cream)]">
                      <img
                        src={item.url}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="bg-white/95 px-1.5 py-1">
                      <p className="truncate text-[10px] font-medium text-[var(--ink)]" title={item.name}>
                        {item.name}
                      </p>
                      <p className="text-[9px] text-[var(--ink-60)]">
                        {item.folder}
                        {item.sizeBytes ? ` · ${formatBytes(item.sizeBytes)}` : ""}
                      </p>
                    </div>
                    {selected && (
                      <span className="absolute top-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--green-500)] text-white shadow">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    {item.source === "uploaded" && item.storagePath && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteUploaded(item, e)}
                        className="absolute top-1.5 right-1.5 hidden h-6 w-6 items-center justify-center rounded-full bg-white/90 text-rose-600 shadow hover:bg-rose-50 group-hover:flex"
                        title="Delete from storage"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
