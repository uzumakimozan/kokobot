import type { Levels } from "./levels";
import type { ResolutionId } from "./sizes";

export type OutputFormat = "jpeg" | "png";

export interface EnhanceSettings {
  resolution: ResolutionId;
  strength: number;
  format: OutputFormat;
}

export interface SourceImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
}

export interface RenderParams {
  strength: number;
  levels: Levels;
}

export interface EnhanceResult {
  blob: Blob;
  width: number;
  height: number;
  engine: "webgl" | "canvas";
  durationMs: number;
}

export interface EnhancedOutput extends EnhanceResult {
  url: string;
}
