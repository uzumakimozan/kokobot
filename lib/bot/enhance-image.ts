import sharp from "sharp";
import { getResolution, type ResolutionId } from "@/lib/enhancer/sizes";

export type BotOutputFormat = "jpeg" | "png" | "webp";

export interface BotEnhanceOptions {
  size: ResolutionId;
  format: BotOutputFormat;
  strength: number;
}

export interface BotEnhanceResult {
  buffer: Buffer;
  width: number;
  height: number;
  format: BotOutputFormat;
  contentType: string;
}

export type BotEnhanceErrorCode =
  | "invalid-image"
  | "unsupported-format"
  | "too-many-pixels"
  | "output-too-large";

export class BotEnhanceError extends Error {
  readonly code: BotEnhanceErrorCode;

  constructor(code: BotEnhanceErrorCode) {
    super(code);
    this.name = "BotEnhanceError";
    this.code = code;
  }
}

// Vercel caps function response bodies at 4.5 MB, so encoded output stays below this.
// JPEG/WebP step quality down to fit; oversized PNG falls back to JPEG.
const MAX_OUTPUT_BYTES = 4_000_000;
const MAX_INPUT_PIXELS = 80_000_000;
const SAMPLE_LONG_SIDE = 256;
const CLIP_RATIO = 0.004;
const MIN_SPREAD = 48;

const ALLOWED_INPUT_FORMATS = new Set([
  "jpeg",
  "png",
  "webp",
  "gif",
  "avif",
  "heif",
  "tiff",
]);

const CONTENT_TYPES: Record<BotOutputFormat, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

interface Levels {
  black: number;
  white: number;
}

const NEUTRAL_LEVELS: Levels = { black: 0, white: 1 };

// Mirrors lib/enhancer/levels.ts so the bot output grades like the browser studio.
async function analyzeLevels(input: Buffer): Promise<Levels> {
  const { data, info } = await sharp(input, { failOn: "error" })
    .rotate()
    .resize({
      width: SAMPLE_LONG_SIDE,
      height: SAMPLE_LONG_SIDE,
      fit: "inside",
      withoutEnlargement: true,
    })
    .flatten({ background: "#ffffff" })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const histogram = new Uint32Array(256);
  const { channels } = info;
  for (let i = 0; i < data.length; i += channels) {
    const luma = Math.round(
      0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2],
    );
    histogram[luma] += 1;
  }

  const total = info.width * info.height;
  const lowTarget = total * CLIP_RATIO;
  const highTarget = total * (1 - CLIP_RATIO);

  let accumulated = 0;
  let black = 0;
  for (let value = 0; value < 256; value += 1) {
    accumulated += histogram[value];
    if (accumulated >= lowTarget) {
      black = value;
      break;
    }
  }

  accumulated = 0;
  let white = 255;
  for (let value = 0; value < 256; value += 1) {
    accumulated += histogram[value];
    if (accumulated >= highTarget) {
      white = value;
      break;
    }
  }

  if (white - black < MIN_SPREAD) return NEUTRAL_LEVELS;
  return { black: black / 255, white: white / 255 };
}

function buildPipeline(
  input: Buffer,
  longSide: number,
  levels: Levels,
  strength: number,
) {
  let pipeline = sharp(input, {
    failOn: "error",
    limitInputPixels: MAX_INPUT_PIXELS,
    animated: false,
  })
    .rotate()
    .resize({
      width: longSide,
      height: longSide,
      fit: "inside",
      kernel: "lanczos3",
    })
    .flatten({ background: "#ffffff" });

  const amount = 0.85 * strength;
  const range = Math.max(levels.white - levels.black, 1e-3);
  if (amount > 0 && range < 1) {
    const slope = 1 - amount + amount / range;
    const intercept = (-amount * levels.black * 255) / range;
    pipeline = pipeline.linear(slope, intercept);
  }

  if (strength > 0) {
    pipeline = pipeline.modulate({ saturation: 1 + 0.14 * strength });
    pipeline = pipeline.sharpen({
      sigma: 0.4 + 1.0 * strength,
      m1: 0.8,
      m2: 1.6,
    });
  }

  return pipeline;
}

type SharpInstance = ReturnType<typeof sharp>;

async function encodeJpegLike(
  makePipeline: () => SharpInstance,
  format: "jpeg" | "webp",
): Promise<{ buffer: Buffer; width: number; height: number }> {
  const qualities = [88, 80, 72, 64, 56, 48];
  let last: { buffer: Buffer; width: number; height: number } | null = null;

  for (const quality of qualities) {
    const encoded = makePipeline();
    const output =
      format === "jpeg"
        ? await encoded.jpeg({ quality, mozjpeg: true }).toBuffer({ resolveWithObject: true })
        : await encoded.webp({ quality }).toBuffer({ resolveWithObject: true });
    last = {
      buffer: output.data,
      width: output.info.width,
      height: output.info.height,
    };
    if (output.data.byteLength <= MAX_OUTPUT_BYTES) return last;
  }

  throw new BotEnhanceError("output-too-large");
}

export async function enhanceImageForBot(
  input: Buffer,
  options: BotEnhanceOptions,
): Promise<BotEnhanceResult> {
  const strength = Math.min(1, Math.max(0, options.strength));

  let width: number | undefined;
  let height: number | undefined;
  let format: string | undefined;
  try {
    const metadata = await sharp(input, {
      failOn: "error",
      limitInputPixels: MAX_INPUT_PIXELS,
    }).metadata();
    width = metadata.width;
    height = metadata.height;
    format = metadata.format;
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    throw new BotEnhanceError(
      message.includes("pixel limit") ? "too-many-pixels" : "invalid-image",
    );
  }

  if (!format || !ALLOWED_INPUT_FORMATS.has(format)) {
    throw new BotEnhanceError("unsupported-format");
  }
  if (!width || !height) throw new BotEnhanceError("invalid-image");

  const { longSide } = getResolution(options.size);
  const levels = await analyzeLevels(input);
  const makePipeline = () => buildPipeline(input, longSide, levels, strength);

  try {
    if (options.format === "png") {
      const output = await makePipeline()
        .png({ compressionLevel: 9 })
        .toBuffer({ resolveWithObject: true });
      if (output.data.byteLength <= MAX_OUTPUT_BYTES) {
        return {
          buffer: output.data,
          width: output.info.width,
          height: output.info.height,
          format: "png",
          contentType: CONTENT_TYPES.png,
        };
      }
      // Lossless PNG photos easily pass the response cap, so fall back to JPEG.
      const fallback = await encodeJpegLike(makePipeline, "jpeg");
      return {
        ...fallback,
        format: "jpeg",
        contentType: CONTENT_TYPES.jpeg,
      };
    }

    const encoded = await encodeJpegLike(makePipeline, options.format);
    return {
      ...encoded,
      format: options.format,
      contentType: CONTENT_TYPES[options.format],
    };
  } catch (error) {
    if (error instanceof BotEnhanceError) throw error;
    throw new BotEnhanceError("invalid-image");
  }
}
