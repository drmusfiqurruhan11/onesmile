/**
 * Video & Reel Security and Parsing Helper
 * Enforces strict whitelist validation, protects against XSS,
 * and generates standardized embed URLs for Facebook Reels and YouTube.
 */

export interface ParsedVideo {
  platform: "facebook_reel" | "youtube";
  videoId: string;
  originalUrl: string;
  embedUrl: string;
  valid: boolean;
  error?: string;
}

export function parseVideoUrl(input: string): ParsedVideo {
  const trimmed = (input || "").trim();

  if (!trimmed) {
    return {
      platform: "facebook_reel",
      videoId: "",
      originalUrl: "",
      embedUrl: "",
      valid: false,
      error: "Video URL or ID cannot be empty.",
    };
  }

  // 1. Check for YouTube Video / Shorts / Shortened URL
  // YouTube video ID pattern: 11 characters (letters, numbers, underscores, dashes)
  const ytRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const ytMatch = trimmed.match(ytRegex);

  if (ytMatch && ytMatch[1]) {
    const id = ytMatch[1];
    return {
      platform: "youtube",
      videoId: id,
      originalUrl: `https://www.youtube.com/watch?v=${id}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      valid: true,
    };
  }

  // Check if raw YouTube ID was passed (11 alphanumeric characters)
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return {
      platform: "youtube",
      videoId: trimmed,
      originalUrl: `https://www.youtube.com/watch?v=${trimmed}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${trimmed}`,
      valid: true,
    };
  }

  // 2. Check for Facebook Reel or Video
  // FB Reel IDs are numeric strings (8 to 25 digits)
  const fbReelRegex = /facebook\.com\/(?:reel\/|.*\/videos\/)(\d{8,25})/;
  const fbMatch = trimmed.match(fbReelRegex);

  if (fbMatch && fbMatch[1]) {
    const id = fbMatch[1];
    const originalUrl = `https://www.facebook.com/reel/${id}`;
    const embedUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(originalUrl)}&show_text=false&width=270&height=480&t=0`;
    return {
      platform: "facebook_reel",
      videoId: id,
      originalUrl,
      embedUrl,
      valid: true,
    };
  }

  // Check if raw Facebook Reel ID was passed (digits only)
  if (/^\d{8,25}$/.test(trimmed)) {
    const originalUrl = `https://www.facebook.com/reel/${trimmed}`;
    const embedUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(originalUrl)}&show_text=false&width=270&height=480&t=0`;
    return {
      platform: "facebook_reel",
      videoId: trimmed,
      originalUrl,
      embedUrl,
      valid: true,
    };
  }

  return {
    platform: "facebook_reel",
    videoId: "",
    originalUrl: trimmed,
    embedUrl: "",
    valid: false,
    error: "Invalid video link. Please enter a valid Facebook Reel link or YouTube video/shorts link.",
  };
}
