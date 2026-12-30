export type ResolutionId = "4k" | "2k" | "fhd";

export interface ResolutionPreset {
  id: ResolutionId;
  label: string;
  longSide: number;
}

export const RESOLUTIONS: ResolutionPreset[] = [
  { id: "4k", label: "4K", longSide: 3840 },
  { id: "2k", label: "2K", longSide: 2560 },
  { id: "fhd", label: "FHD", longSide: 1920 },
];

export function getResolution(id: ResolutionId): ResolutionPreset {
  return RESOLUTIONS.find((preset) => preset.id === id) ?? RESOLUTIONS[0];
}

export interface Size {
  width: number;
  height: number;
}

export function computeOutputSize(
  width: number,
  height: number,
  longSide: number,
): Size {
  const currentLong = Math.max(width, height);
  const scale = longSide / currentLong;
  return {
    width: Math.min(longSide, Math.max(1, Math.round(width * scale))),
    height: Math.min(longSide, Math.max(1, Math.round(height * scale))),
  };
}
