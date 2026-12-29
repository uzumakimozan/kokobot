"use client";

import type { ReactNode } from "react";
import { Download, Share2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/enhancer/download";
import { getResolution, RESOLUTIONS, type ResolutionId, type Size } from "@/lib/enhancer/sizes";
import type { EnhancedOutput, OutputFormat } from "@/lib/enhancer/types";

const FORMATS: Array<{ id: OutputFormat; label: string; hint: string }> = [
  { id: "jpeg", label: "JPG", hint: "حجم أصغر" },
  { id: "png", label: "PNG", hint: "بدون فقدان" },
];

interface StudioControlsProps {
  resolution: ResolutionId;
  onResolutionChange: (value: ResolutionId) => void;
  strength: number;
  onStrengthChange: (value: number) => void;
  format: OutputFormat;
  onFormatChange: (value: OutputFormat) => void;
  sourceSize: Size | null;
  result: EnhancedOutput | null;
  processing: boolean;
  canShare: boolean;
  onDownload: () => void;
  onShare: () => void;
}

export function StudioControls({
  resolution,
  onResolutionChange,
  strength,
  onStrengthChange,
  format,
  onFormatChange,
  sourceSize,
  result,
  processing,
  canShare,
  onDownload,
  onShare,
}: StudioControlsProps) {
  const selected = getResolution(resolution);

  let status: ReactNode = "ارفع صورة للبدء.";
  if (result && sourceSize) {
    status = (
      <>
        جاهزة:{" "}
        <span dir="ltr" className="font-semibold text-foreground">
          {result.width} × {result.height}
        </span>
        {" · "}
        {formatBytes(result.blob.size)}
      </>
    );
  } else if (processing) {
    status = "جاري التحسين…";
  } else if (sourceSize) {
    status = "اضبط الإعدادات ثم نزّل الصورة.";
  }

  const downloadDisabled = !result || processing;

  return (
    <div className="p-4 pt-5 sm:p-6 sm:pt-6">
      <div className="grid gap-6 md:grid-cols-12 md:gap-8">
        <div className="flex flex-col gap-5 md:col-span-7">
          <div>
            <p id="resolution-label" className="mb-2 text-sm font-semibold text-muted">
              الدقة النهائية
            </p>
            <div
              role="radiogroup"
              aria-labelledby="resolution-label"
              className="grid grid-cols-3 gap-1 rounded-2xl border border-border bg-background p-1"
            >
              {RESOLUTIONS.map((preset) => {
                const active = preset.id === resolution;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onResolutionChange(preset.id)}
                    className={cn(
                      "flex flex-col items-center rounded-xl px-2 py-2.5 text-sm leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                      active
                        ? "bg-foreground text-background shadow-sm"
                        : "text-muted hover:bg-card hover:text-foreground",
                    )}
                  >
                    <span className="font-display text-base font-bold">{preset.label}</span>
                    <span className={cn("tabular-nums", active ? "opacity-80" : "opacity-75")}>
                      {preset.longSide} بكسل
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-4">
              <label htmlFor="strength" className="text-sm font-semibold text-muted">
                قوة التحسين
              </label>
              <output
                htmlFor="strength"
                className="text-sm font-semibold tabular-nums text-foreground"
              >
                {strength}%
              </output>
            </div>
            <input
              id="strength"
              type="range"
              min={0}
              max={100}
              step={5}
              value={strength}
              dir="ltr"
              onChange={(event) => onStrengthChange(Number(event.target.value))}
              className="h-2 w-full cursor-pointer accent-accent"
            />
            <div className="mt-1 flex justify-between text-sm text-muted">
              <span>طبيعي</span>
              <span>قوي</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 md:col-span-5">
          <div>
            <p id="format-label" className="mb-2 text-sm font-semibold text-muted">
              صيغة الملف
            </p>
            <div
              role="radiogroup"
              aria-labelledby="format-label"
              className="grid grid-cols-2 gap-1 rounded-2xl border border-border bg-background p-1"
            >
              {FORMATS.map((item) => {
                const active = item.id === format;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onFormatChange(item.id)}
                    className={cn(
                      "flex flex-col items-center rounded-xl px-2 py-2.5 text-sm leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                      active
                        ? "bg-foreground text-background shadow-sm"
                        : "text-muted hover:bg-card hover:text-foreground",
                    )}
                  >
                    <span className="font-display text-base font-bold">{item.label}</span>
                    <span className={cn(active ? "opacity-80" : "opacity-75")}>{item.hint}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={onDownload}
              disabled={downloadDisabled}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 text-base font-semibold text-accent-foreground transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:brightness-100 disabled:active:scale-100"
            >
              <Download className="h-5 w-5" aria-hidden />
              {result ? `تنزيل بدقة ${selected.label}` : "تنزيل الصورة"}
            </button>

            {canShare && (
              <button
                type="button"
                onClick={onShare}
                disabled={downloadDisabled}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground transition hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Share2 className="h-4 w-4" aria-hidden />
                مشاركة أو حفظ في الصور
              </button>
            )}
          </div>
        </div>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="mt-5 border-t border-border pt-4 text-sm tabular-nums text-muted"
      >
        {status}
      </p>
    </div>
  );
}
