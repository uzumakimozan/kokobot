import type { RenderParams } from "./types";

export function renderWithCanvas(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  outputWidth: number,
  outputHeight: number,
  params: RenderParams,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = outputWidth;
  canvas.height = outputHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("canvas-unavailable");

  drawStepped(context, canvas, source, sourceWidth, sourceHeight, outputWidth, outputHeight);

  const imageData = context.getImageData(0, 0, outputWidth, outputHeight);
  applyPixelEnhancements(imageData, params);
  context.putImageData(imageData, 0, 0);
  return canvas;
}

function drawStepped(
  context: CanvasRenderingContext2D,
  finalCanvas: HTMLCanvasElement,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  outputWidth: number,
  outputHeight: number,
) {
  const scale = Math.max(outputWidth / sourceWidth, outputHeight / sourceHeight);
  const steps = Math.max(1, Math.ceil(Math.log2(Math.max(1, scale))));
  let current: CanvasImageSource = source;
  let currentWidth = sourceWidth;
  let currentHeight = sourceHeight;

  for (let step = 1; step <= steps; step += 1) {
    const isFinal = step === steps;
    const ratio = Math.pow(scale, step / steps);
    const width = isFinal ? outputWidth : Math.max(1, Math.round(sourceWidth * ratio));
    const height = isFinal ? outputHeight : Math.max(1, Math.round(sourceHeight * ratio));

    let targetContext: CanvasRenderingContext2D | null;
    let target: HTMLCanvasElement;
    if (isFinal) {
      target = finalCanvas;
      targetContext = context;
    } else {
      target = document.createElement("canvas");
      target.width = width;
      target.height = height;
      targetContext = target.getContext("2d");
    }
    if (!targetContext) throw new Error("canvas-unavailable");

    targetContext.imageSmoothingEnabled = true;
    targetContext.imageSmoothingQuality = "high";
    targetContext.drawImage(current, 0, 0, currentWidth, currentHeight, 0, 0, width, height);

    current = target;
    currentWidth = width;
    currentHeight = height;
  }
}

export function applyPixelEnhancements(imageData: ImageData, params: RenderParams) {
  const { data, width, height } = imageData;
  const { strength, levels } = params;
  const levelsAmount = 0.85 * strength;
  const saturation = 1 + 0.14 * strength;
  const sharpen = 0.9 * strength;

  const range = Math.max(levels.white - levels.black, 1e-3);
  const lut = new Uint8ClampedArray(256);
  for (let value = 0; value < 256; value += 1) {
    const normalized = value / 255;
    const leveled = Math.min(1, Math.max(0, (normalized - levels.black) / range));
    lut[value] = Math.round(255 * (normalized + (leveled - normalized) * levelsAmount));
  }

  for (let i = 0; i < data.length; i += 4) {
    let r = lut[data[i]];
    let g = lut[data[i + 1]];
    let b = lut[data[i + 2]];
    const alpha = data[i + 3] / 255;

    if (saturation !== 1) {
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r = luma + (r - luma) * saturation;
      g = luma + (g - luma) * saturation;
      b = luma + (b - luma) * saturation;
    }

    if (alpha < 1) {
      const matte = 255 * (1 - alpha);
      r = r * alpha + matte;
      g = g * alpha + matte;
      b = b * alpha + matte;
      data[i + 3] = 255;
    }

    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }

  if (sharpen <= 0) return;

  // Streaming unsharp mask: only three row buffers stay in memory, so 4K stays light on phones.
  let previousRow = new Float32Array(width);
  let currentRow = new Float32Array(width);
  let nextRow = new Float32Array(width);

  blurRow(data, width, 0, previousRow);
  blurRow(data, width, 0, currentRow);

  for (let y = 0; y < height; y += 1) {
    blurRow(data, width, Math.min(y + 1, height - 1), nextRow);
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x += 1) {
      const blended = (previousRow[x] + 2 * currentRow[x] + nextRow[x]) * 0.25;
      const i = rowOffset + x * 4;
      const luma = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      const boost = (luma - blended) * sharpen;
      if (boost !== 0) {
        data[i] = data[i] + boost;
        data[i + 1] = data[i + 1] + boost;
        data[i + 2] = data[i + 2] + boost;
      }
    }
    const recycled = previousRow;
    previousRow = currentRow;
    currentRow = nextRow;
    nextRow = recycled;
  }
}

function blurRow(
  data: Uint8ClampedArray,
  width: number,
  y: number,
  output: Float32Array,
) {
  const rowOffset = y * width * 4;
  const lumaAt = (x: number) => {
    const i = rowOffset + x * 4;
    return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  };

  let previous = lumaAt(0);
  let current = previous;
  for (let x = 0; x < width; x += 1) {
    const next = x < width - 1 ? lumaAt(x + 1) : current;
    output[x] = (previous + 2 * current + next) * 0.25;
    previous = current;
    current = next;
  }
}
