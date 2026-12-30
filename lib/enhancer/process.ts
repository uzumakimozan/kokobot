import { analyzeLevels } from "./levels";
import { renderWithCanvas } from "./canvas-renderer";
import { getWebGLEnhancer } from "./webgl-renderer";
import { computeOutputSize, getResolution } from "./sizes";
import type {
  EnhanceResult,
  EnhanceSettings,
  RenderParams,
  SourceImage,
} from "./types";

const JPEG_QUALITY = 0.92;

let scratchCanvas: HTMLCanvasElement | null = null;

function prepareTextureSource(
  image: SourceImage,
  maxLongSide: number,
): { source: CanvasImageSource; width: number; height: number } {
  const currentLong = Math.max(image.width, image.height);
  if (currentLong <= maxLongSide) {
    return { source: image.source, width: image.width, height: image.height };
  }

  const scale = maxLongSide / currentLong;
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  if (!scratchCanvas) scratchCanvas = document.createElement("canvas");
  scratchCanvas.width = width;
  scratchCanvas.height = height;
  const context = scratchCanvas.getContext("2d");
  if (!context) return { source: image.source, width: image.width, height: image.height };

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image.source, 0, 0, width, height);
  return { source: scratchCanvas, width, height };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("encode-failed"))),
      type,
      quality,
    );
  });
}

export async function enhanceImage(
  image: SourceImage,
  settings: EnhanceSettings,
): Promise<EnhanceResult> {
  const startedAt = performance.now();
  const { longSide } = getResolution(settings.resolution);
  const { width: outputWidth, height: outputHeight } = computeOutputSize(
    image.width,
    image.height,
    longSide,
  );

  const params: RenderParams = {
    strength: Math.min(1, Math.max(0, settings.strength)),
    levels: analyzeLevels(image.source, image.width, image.height),
  };

  let output: HTMLCanvasElement;
  let engine: EnhanceResult["engine"] = "canvas";

  const enhancer = getWebGLEnhancer();
  if (enhancer) {
    const textureLimit = Math.min(
      enhancer.maxTextureSize,
      Math.max(outputWidth, outputHeight) * 2,
    );
    const prepared = prepareTextureSource(image, textureLimit);
    try {
      output = enhancer.render(
        prepared.source,
        prepared.width,
        prepared.height,
        outputWidth,
        outputHeight,
        params,
      );
      engine = "webgl";
    } catch {
      output = renderWithCanvas(
        prepared.source,
        prepared.width,
        prepared.height,
        outputWidth,
        outputHeight,
        params,
      );
    }
  } else {
    output = renderWithCanvas(
      image.source,
      image.width,
      image.height,
      outputWidth,
      outputHeight,
      params,
    );
  }

  const mimeType = settings.format === "png" ? "image/png" : "image/jpeg";
  const blob = await canvasToBlob(
    output,
    mimeType,
    settings.format === "png" ? undefined : JPEG_QUALITY,
  );

  return {
    blob,
    width: outputWidth,
    height: outputHeight,
    engine,
    durationMs: performance.now() - startedAt,
  };
}
