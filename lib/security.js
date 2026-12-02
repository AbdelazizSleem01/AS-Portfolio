import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import mongoose from "mongoose";
import sanitizeHtml from "sanitize-html";

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm"];

/**
 * Verifies the caller is an authenticated Clerk admin user.
 * If ADMIN_USER_IDS is configured (comma-separated Clerk user IDs),
 * enforces that the authenticated user is in that allowlist.
 * Returns null if authorized, or a NextResponse (401/403) if denied.
 */
export async function requireAdmin() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized: authentication required" },
        { status: 401, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const allowlist = (process.env.ADMIN_USER_IDS || "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);

    if (allowlist.length > 0 && !allowlist.includes(userId)) {
      return NextResponse.json(
        { error: "Forbidden: admin privileges required" },
        { status: 403, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    return null;
  } catch (error) {
    console.error("Auth check failed:", error);
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}

export function isValidObjectId(id) {
  return typeof id === "string" && mongoose.Types.ObjectId.isValid(id);
}

export function invalidIdResponse(label = "ID") {
  return NextResponse.json({ error: `Invalid ${label}` }, { status: 400 });
}

export function getClientIp(request) {
  const candidates = [
    request.headers.get("x-forwarded-for"),
    request.headers.get("x-real-ip"),
    request.headers.get("cf-connecting-ip"),
    request.headers.get("x-vercel-forwarded-for"),
  ];
  for (const raw of candidates) {
    if (raw) {
      const ip = raw.split(",")[0].trim();
      if (ip) return ip;
    }
  }
  return "unknown";
}

export function sanitizeRichHtml(rawHtml) {
  if (!rawHtml || typeof rawHtml !== "string") return "";
  return sanitizeHtml(rawHtml, {
    allowedTags: [
      "b", "i", "em", "strong", "a", "p", "span", "img",
      "h1", "h2", "h3", "h4", "h5", "h6", "div", "br",
      "u", "mark", "ul", "ol", "li", "blockquote", "code", "pre",
    ],
    allowedAttributes: {
      span: ["style", "class"],
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height"],
      p: ["style", "class"],
      h1: ["style", "class"],
      h2: ["style", "class"],
      h3: ["style", "class"],
      h4: ["style", "class"],
      h5: ["style", "class"],
      h6: ["style", "class"],
      div: ["style", "class"],
      mark: ["style", "class"],
      u: ["style", "class"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedStyles: {
      "*": {
        "text-align": [/^left$/, /^right$/, /^center$/, /^justify$/],
        "font-size": [/^[0-9]+(px|em|%)$/],
        "line-height": [/^[0-9]+(px|em|%)$/],
        color: [
          /^#[0-9A-Fa-f]{6}$/,
          /^rgb\(\s*(\d{1,3}%?)\s*,\s*(\d{1,3}%?)\s*,\s*(\d{1,3}%?)\s*\)$/,
        ],
        "background-color": [
          /^#[0-9A-Fa-f]{6}$/,
          /^rgb\(\s*(\d{1,3}%?)\s*,\s*(\d{1,3}%?)\s*,\s*(\d{1,3}%?)\s*\)$/,
        ],
        "text-decoration": [/^underline$/],
      },
    },
  });
}

export function validateImageFile(file, maxSize = MAX_IMAGE_SIZE) {
  if (!file || typeof file === "string" || file.size === 0) {
    return { valid: false, error: "Invalid file" };
  }
  if (file.size > maxSize) {
    return { valid: false, error: `Image exceeds ${Math.round(maxSize / (1024 * 1024))}MB limit` };
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, error: "Invalid image type. Allowed: JPEG, PNG, WebP" };
  }
  return { valid: true };
}

export function parsePagination(searchParams, { defaultLimit = 50, maxLimit = 100 } = {}) {
  const rawPage = parseInt(searchParams.get("page") || "1", 10);
  const rawLimit = parseInt(searchParams.get("limit") || String(defaultLimit), 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0
    ? Math.min(rawLimit, maxLimit)
    : defaultLimit;
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}
