import type { OutputFormat } from "./types";

export function buildFileName(
  originalName: string,
  longSide: number,
  format: OutputFormat,
): string {
  const base = originalName.replace(/\.[^.]+$/, "").trim() || "koko";
  const safeBase = base.slice(0, 60);
  return `${safeBase}-koko-${longSide}.${format === "png" ? "png" : "jpg"}`;
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = "noopener";
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function formatBytes(bytes: number): string {
  const megabytes = bytes / (1024 * 1024);
  if (megabytes >= 1) return `${megabytes.toFixed(1)} ميجابايت`;
  return `${Math.max(1, Math.round(bytes / 1024))} كيلوبايت`;
}
