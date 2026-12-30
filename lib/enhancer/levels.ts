export interface Levels {
  black: number;
  white: number;
}

const NEUTRAL_LEVELS: Levels = { black: 0, white: 1 };
const SAMPLE_LONG_SIDE = 256;
const CLIP_RATIO = 0.004;
const MIN_SPREAD = 48;

export function analyzeLevels(
  source: CanvasImageSource,
  width: number,
  height: number,
): Levels {
  if (typeof document === "undefined") return NEUTRAL_LEVELS;

  const scale = Math.min(1, SAMPLE_LONG_SIDE / Math.max(width, height));
  const sampleWidth = Math.max(1, Math.round(width * scale));
  const sampleHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = sampleWidth;
  canvas.height = sampleHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return NEUTRAL_LEVELS;

  context.drawImage(source, 0, 0, sampleWidth, sampleHeight);
  const { data } = context.getImageData(0, 0, sampleWidth, sampleHeight);

  const histogram = new Uint32Array(256);
  for (let i = 0; i < data.length; i += 4) {
    const luma = Math.round(
      0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2],
    );
    histogram[luma] += 1;
  }

  const total = sampleWidth * sampleHeight;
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
