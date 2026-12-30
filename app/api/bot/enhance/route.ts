import { NextResponse, type NextRequest } from "next/server";
import {
  BotEnhanceError,
  enhanceImageForBot,
  type BotOutputFormat,
} from "@/lib/bot/enhance-image";
import type { ResolutionId } from "@/lib/enhancer/sizes";
import { verifyApiKey } from "@/lib/owner/security";

export const maxDuration = 60;

const MAX_UPLOAD_BYTES = 12_000_000;
const SIZE_IDS: ResolutionId[] = ["4k", "2k", "fhd"];
const FORMAT_IDS: BotOutputFormat[] = ["jpeg", "png", "webp"];
const DEFAULT_STRENGTH = 60;

function jsonError(status: number, error: string, headers?: Record<string, string>) {
  return NextResponse.json(
    { ok: false, error },
    { status, headers: { "Cache-Control": "no-store", ...headers } },
  );
}

function readApiKey(request: NextRequest): string | null {
  const authorization = request.headers.get("authorization");
  if (authorization?.toLowerCase().startsWith("bearer ")) {
    return authorization.slice(7).trim();
  }
  return request.headers.get("x-api-key")?.trim() || null;
}

function asString(value: FormDataEntryValue | string | null): string | null {
  return typeof value === "string" ? value : null;
}

function normalizeOptions(sizeRaw: string | null, formatRaw: string | null, strengthRaw: string | null) {
  const size: ResolutionId = SIZE_IDS.includes(sizeRaw as ResolutionId)
    ? (sizeRaw as ResolutionId)
    : "4k";
  const format: BotOutputFormat = FORMAT_IDS.includes(formatRaw as BotOutputFormat)
    ? (formatRaw as BotOutputFormat)
    : "jpeg";
  const parsedStrength = Number.parseFloat(strengthRaw ?? "");
  const strength = Number.isFinite(parsedStrength)
    ? Math.min(1, Math.max(0, parsedStrength / 100))
    : DEFAULT_STRENGTH / 100;
  return { size, format, strength };
}

export async function POST(request: NextRequest) {
  if (!verifyApiKey(readApiKey(request))) {
    return jsonError(401, "unauthorized", { "WWW-Authenticate": "Bearer" });
  }

  const contentType = request.headers.get("content-type") ?? "";
  let imageBuffer: Buffer | null = null;
  let sizeRaw: string | null = null;
  let formatRaw: string | null = null;
  let strengthRaw: string | null = null;

  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("image") ?? form.get("file") ?? form.get("photo");
      if (!file || typeof file === "string") {
        return jsonError(400, "missing_image");
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        return jsonError(413, "image_too_large");
      }
      imageBuffer = Buffer.from(await file.arrayBuffer());
      sizeRaw = asString(form.get("size"));
      formatRaw = asString(form.get("format"));
      strengthRaw = asString(form.get("strength"));
    } else if (contentType.startsWith("image/")) {
      const body = await request.arrayBuffer();
      if (body.byteLength > MAX_UPLOAD_BYTES) {
        return jsonError(413, "image_too_large");
      }
      imageBuffer = Buffer.from(body);
      const params = new URL(request.url).searchParams;
      sizeRaw = params.get("size");
      formatRaw = params.get("format");
      strengthRaw = params.get("strength");
    } else {
      return jsonError(415, "unsupported_content_type");
    }
  } catch {
    return jsonError(400, "invalid_body");
  }

  if (!imageBuffer || imageBuffer.byteLength === 0) {
    return jsonError(400, "missing_image");
  }

  const options = normalizeOptions(sizeRaw, formatRaw, strengthRaw);

  try {
    const result = await enhanceImageForBot(imageBuffer, options);
    const extension = result.format === "jpeg" ? "jpg" : result.format;
    return new Response(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        "Content-Type": result.contentType,
        "Content-Length": String(result.buffer.byteLength),
        "Cache-Control": "no-store",
        "X-Image-Width": String(result.width),
        "X-Image-Height": String(result.height),
        "Content-Disposition": `inline; filename="koko-${options.size}.${extension}"`,
      },
    });
  } catch (error) {
    if (error instanceof BotEnhanceError) {
      if (error.code === "output-too-large") {
        return jsonError(413, error.code);
      }
      if (error.code === "unsupported-format") {
        return jsonError(415, error.code);
      }
      return jsonError(400, error.code);
    }
    console.error("[koko] bot enhance failed", error);
    return jsonError(500, "enhance_failed");
  }
}
