/**
 * Cybersecurity Hardening & Session Utilities
 * Designed to Enterprise Security Standards:
 * - Constant-time comparison to prevent timing attacks
 * - HMAC-SHA256 signed stateless session tokens (Web Crypto API & Edge Runtime compliant)
 * - In-memory rate limiting against brute force
 * - Input string sanitization
 */

const SESSION_COOKIE_NAME = "onesmile_admin_session";
const GUIDES_COOKIE_NAME = "onesmile_guides_access";
const GUIDES_COOKIE_MAX_AGE_SEC = 7 * 24 * 60 * 60; // 7 days
const DEFAULT_SECRET = "onesmile-prod-secret-key-salt-2026-auth-token-protect";

function getSecretKey(): string {
  return process.env.SESSION_SECRET || DEFAULT_SECRET;
}

// 1. Timing-Safe String Equality Check
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

// 2. Base64 URL Encoding/Decoding (Universal: Node & Edge compatible)
function base64UrlEncode(str: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "utf-8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlDecode(str: string): string {
  str = str.replace(/-/g, "+").replace(/_/g, "/");
  while (str.length % 4) {
    str += "=";
  }
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "base64").toString("utf-8");
  }
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

// 3. HMAC-SHA256 Signature using Standard Web Crypto API
async function sign(data: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  const bytes = new Uint8Array(signature);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return (typeof Buffer !== "undefined"
    ? Buffer.from(signature).toString("base64")
    : btoa(binary)
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export interface AdminSessionPayload {
  email: string;
  role: "admin" | "superadmin";
  iat: number;
  exp: number;
}

// 4. Create Signed Session Token (Valid for 7 days)
export async function createSessionToken(email: string, role: "admin" | "superadmin" = "admin"): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    email,
    role,
    iat: now,
    exp: now + 7 * 24 * 60 * 60, // 7 days
  };

  const payloadEncoded = base64UrlEncode(JSON.stringify(payload));
  const signature = await sign(payloadEncoded, getSecretKey());
  return `${payloadEncoded}.${signature}`;
}

// 5. Verify Signed Session Token
export async function verifySessionToken(token: string | null | undefined): Promise<AdminSessionPayload | null> {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return null;
  }

  const [payloadEncoded, signature] = token.split(".");
  if (!payloadEncoded || !signature) {
    return null;
  }

  const expectedSignature = await sign(payloadEncoded, getSecretKey());
  if (!timingSafeEqual(signature, expectedSignature)) {
    return null; // Tampered token
  }

  try {
    const jsonStr = base64UrlDecode(payloadEncoded);
    const payload: AdminSessionPayload = JSON.parse(jsonStr);

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      return null; // Expired
    }

    return payload;
  } catch {
    return null;
  }
}

// 6. Sliding Window Rate Limiter
interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();

export function checkRateLimit(
  identifier: string,
  limit: number = 5,
  windowMs: number = 15 * 60 * 1000
): { allowed: boolean; remaining: number; retryAfterSec?: number } {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  if (!record || now > record.resetAt) {
    rateLimitStore.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (record.count >= limit) {
    const retryAfterSec = Math.ceil((record.resetAt - now) / 1000);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  record.count += 1;
  return { allowed: true, remaining: limit - record.count };
}

// 7. Input Sanitizer
export function sanitizeString(val: unknown): string {
  if (typeof val !== "string") return "";
  return val
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/on\w+\s*=/gi, "")
    .trim();
}

// 8. Patient Guide Access Token (7-day signed cookie for unlocked PDF library)
export interface GuideAccessPayload {
  type: "guides_access";
  leadId: string;
  name: string;
  iat: number;
  exp: number;
}

export async function createGuideAccessToken(leadId: string, name: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: GuideAccessPayload = {
    type: "guides_access",
    leadId: sanitizeString(leadId),
    name: sanitizeString(name).slice(0, 80),
    iat: now,
    exp: now + GUIDES_COOKIE_MAX_AGE_SEC,
  };

  const payloadEncoded = base64UrlEncode(JSON.stringify(payload));
  const signature = await sign(payloadEncoded, getSecretKey());
  return `${payloadEncoded}.${signature}`;
}

export async function verifyGuideAccessToken(
  token: string | null | undefined
): Promise<GuideAccessPayload | null> {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return null;
  }

  const [payloadEncoded, signature] = token.split(".");
  if (!payloadEncoded || !signature) {
    return null;
  }

  const expectedSignature = await sign(payloadEncoded, getSecretKey());
  if (!timingSafeEqual(signature, expectedSignature)) {
    return null;
  }

  try {
    const jsonStr = base64UrlDecode(payloadEncoded);
    const payload = JSON.parse(jsonStr) as Partial<GuideAccessPayload>;
    if (payload.type !== "guides_access" || !payload.leadId || typeof payload.exp !== "number") {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      return null;
    }

    return payload as GuideAccessPayload;
  } catch {
    return null;
  }
}

// 9. PDF Magic Bytes Verification (%PDF-)
export function isValidPdfBuffer(buffer: Buffer | Uint8Array): boolean {
  if (!buffer || buffer.length < 5) return false;
  return (
    buffer[0] === 0x25 && // %
    buffer[1] === 0x50 && // P
    buffer[2] === 0x44 && // D
    buffer[3] === 0x46 && // F
    buffer[4] === 0x2d    // -
  );
}

// 10. Safe CSV Cell Escaping (Prevents Excel formula injection)
export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "").replace(/\r?\n/g, " ");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export { SESSION_COOKIE_NAME, GUIDES_COOKIE_NAME, GUIDES_COOKIE_MAX_AGE_SEC };
