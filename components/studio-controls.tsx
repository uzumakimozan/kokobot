"use client";

import {
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Download, Share2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/enhancer/download";
import { getResolution, RESOLUTIONS, type ResolutionId, type Size } from "@/lib/enhancer/sizes";
import type { EnhancedOutput, OutputFormat } from "@/lib/enhancer/types";

const FORMATS: Array<{ id: OutputFormat; label: string; hint: string }> = [
  { id: "jpeg", label: "JPG", hint: "حجم أصغر" },
  { id: "png", label: "PNG", hint: "بدون فقدان" },
];

const RESOLUTION_IDS: ResolutionId[] = RESOLUTIONS.map((preset) => preset.id);
const FORMAT_IDS: OutputFormat[] = FORMATS.map((item) => item.id);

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

function handleRadioKeys<T extends string>(
  event: KeyboardEvent<HTMLButtonElement>,
  ids: readonly T[],
  current: T,
  onSelect: (id: T) => void,
  focus: (id: T) => void,
) {
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
    return;
  }
  event.preventDefault();
  const index = ids.indexOf(current);
  // The page is RTL: "left" walks forward through the DOM order, "right" backward.
  const forward = event.key === "ArrowLeft" || event.key === "ArrowDown";
  const next = ids[(index + (forward ? 1 : -1) + ids.length) % ids.length];
  onSelect(next);
  focus(next);
}

function segmentClass(active: boolean) {
  return cn(
    "flex flex-col items-center justify-center rounded-xl px-2 py-2.5 text-sm leading-tight transition-colors duration-150 ease-snap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    active ? "bg-foreground text-background" : "text-muted hover:bg-card hover:text-foreground",
  );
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
  const resolutionRefs = useRef<Partial<Record<ResolutionId, HTMLButtonElement | null>>>({});
  const formatRefs = useRef<Partial<Record<OutputFormat, HTMLButtonElement | null>>>({});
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
  const ledLit = Boolean(result) || processing;

  return (
    <div className="p-4 pt-5 sm:p-6">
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
                    ref={(node) => {
                      resolutionRefs.current[preset.id] = node;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => onResolutionChange(preset.id)}
                    onKeyDown={(event) =>
                      handleRadioKeys(
                        event,
                        RESOLUTION_IDS,
                        resolution,
                        onResolutionChange,
                        (id) => resolutionRefs.current[id]?.focus(),
                      )
                    }
                    className={segmentClass(active)}
                  >
                    <span className="font-display text-base font-bold" dir="ltr">
                      {preset.label}
                    </span>
                    <span className="tabular-nums opacity-80">{preset.longSide} بكسل</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-4">
              <label htmlFor="strength" className="text-sm font-semibold text-muted">
                قوة التحسين
              </label>
              <output
                htmlFor="strength"
                className="rounded-md bg-background px-2 py-0.5 text-sm font-semibold tabular-nums text-foreground"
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
              onChange={(event) => onStrengthChange(Number(event.target.value))}
              className="range"
              style={{ "--fill": `${strength}%` } as CSSProperties}
            />
            <div className="flex justify-between text-sm text-muted">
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
                    ref={(node) => {
                      formatRefs.current[item.id] = node;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => onFormatChange(item.id)}
                    onKeyDown={(event) =>
                      handleRadioKeys(
                        event,
                        FORMAT_IDS,
                        format,
                        onFormatChange,
                        (id) => formatRefs.current[id]?.focus(),
                      )
                    }
                    className={segmentClass(active)}
                  >
                    <span className="font-display text-base font-bold" dir="ltr">
                      {item.label}
                    </span>
                    <span className="opacity-80">{item.hint}</span>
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
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 text-base font-semibold text-accent-foreground transition duration-150 ease-snap hover:brightness-95 active:scale-[0.985] focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:brightness-100 disabled:active:scale-100"
            >
              <Download className="size-5" aria-hidden />
              {result ? `تنزيل بدقة ${selected.label}` : "تنزيل الصورة"}
            </button>

            {canShare && (
              <button
                type="button"
                onClick={onShare}
                disabled={downloadDisabled}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors duration-150 ease-snap hover:bg-background active:scale-[0.985] focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100"
              >
                <Share2 className="size-4" aria-hidden />
                مشاركة أو حفظ في الصور
              </button>
            )}
          </div>
        </div>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-border pt-4 text-sm tabular-nums text-muted"
      >
        <span
          aria-hidden
          className={cn("size-2 shrink-0 rounded-full", ledLit ? "bg-accent" : "bg-border")}
        />
        <span>{status}</span>
      </p>
    </div>
  );
}
