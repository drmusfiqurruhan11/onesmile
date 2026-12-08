import sharp from "sharp";

export type DetectedImageFormat = "jpeg" | "png" | "webp" | "gif" | "avif";

export interface OptimizedImageResult {
  buffer: Buffer;
  format: "webp";
  mimeType: "image/webp";
  width: number;
  height: number;
  sizeBytes: number;
  originalBytes: number;
  detectedFormat: DetectedImageFormat;
  qualityUsed: number;
}

const MAX_INPUT_PIXELS = 45_000_000; // Prevent pixel-flood / decompression bombs
const TARGET_MAX_BYTES = 200 * 1024; // Aim <= 200 KB
const HARD_CAP_BYTES = 500 * 1024; // Never exceed 500 KB

/**
 * Authoritative magic-byte verification (never trust MIME header or extension).
 * Rejects SVG, HTML, executables, and polyglot payloads to prevent Stored XSS.
 */
export function detectImageMagicBytes(buf: Buffer): DetectedImageFormat | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: RIFF....WEBP
  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }

  // GIF: GIF87a / GIF89a
  const gifHead = buf.toString("ascii", 0, 6);
  if (gifHead === "GIF87a" || gifHead === "GIF89a") {
    return "gif";
  }

  // AVIF / HEIF ISO BMFF container: ....ftypavif / heic / mif1
  if (buf.toString("ascii", 4, 8) === "ftyp") {
    const brand = buf.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis" || brand === "heic" || brand === "mif1") {
      return "avif";
    }
  }

  return null;
}

/**
 * Re-encodes any validated raster image to metadata-stripped WebP,
 * targeting <= 200 KB (and strictly <= 500 KB) while preserving crisp resolution.
 */
export async function optimizeToWebp(
  inputBuffer: Buffer,
  options?: { maxDimension?: number }
): Promise<OptimizedImageResult> {
  const detectedFormat = detectImageMagicBytes(inputBuffer);
  if (!detectedFormat) {
    throw new Error(
      "Unsupported or invalid image file. Only genuine PNG, JPG, JPEG, WebP, GIF, or AVIF images are allowed."
    );
  }

  const initialMaxDim = options?.maxDimension ?? 1800;

  // Verify metadata safely before full decode
  const basePipeline = sharp(inputBuffer, {
    limitInputPixels: MAX_INPUT_PIXELS,
    failOn: "error",
  });
  const metadata = await basePipeline.metadata();
  if (!metadata.width || !metadata.height) {
    throw new Error("Could not read valid image dimensions.");
  }

  // Normalize orientation via EXIF before stripping all metadata
  const normalizedBuffer = await sharp(inputBuffer, {
    limitInputPixels: MAX_INPUT_PIXELS,
  })
    .rotate()
    .toBuffer();

  const dimensionSteps = [initialMaxDim, 1440, 1200, 960, 760];
  const qualitySteps = [82, 74, 66, 58, 50, 42];

  let bestResult: {
    data: Buffer;
    info: sharp.OutputInfo;
    quality: number;
  } | null = null;

  for (const dim of dimensionSteps) {
    for (const quality of qualitySteps) {
      const { data, info } = await sharp(normalizedBuffer, {
        limitInputPixels: MAX_INPUT_PIXELS,
      })
        .resize({
          width: dim,
          height: dim,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({
          quality,
          effort: 4,
          smartSubsample: true,
        })
        .toBuffer({ resolveWithObject: true });

      bestResult = { data, info, quality };

      // Ideal target achieved (<= 200 KB)
      if (data.byteLength <= TARGET_MAX_BYTES) {
        return {
          buffer: data,
          format: "webp",
          mimeType: "image/webp",
          width: info.width,
          height: info.height,
          sizeBytes: data.byteLength,
          originalBytes: inputBuffer.byteLength,
          detectedFormat,
          qualityUsed: quality,
        };
      }
    }

    // If first dimension step already got under hard cap (500 KB), keep searching smaller only until <= 200 KB
    // Next iteration reduces dimension slightly to hit <= 200 KB cleanly.
  }

  if (!bestResult || bestResult.data.byteLength > HARD_CAP_BYTES) {
    throw new Error("Unable to compress image under the 500 KB storage limit.");
  }

  return {
    buffer: bestResult.data,
    format: "webp",
    mimeType: "image/webp",
    width: bestResult.info.width,
    height: bestResult.info.height,
    sizeBytes: bestResult.data.byteLength,
    originalBytes: inputBuffer.byteLength,
    detectedFormat,
    qualityUsed: bestResult.quality,
  };
}
