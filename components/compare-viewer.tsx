"use client";

import { useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import type { Size } from "@/lib/enhancer/sizes";

interface CompareViewerProps {
  beforeUrl: string;
  afterUrl: string | null;
  beforeSize: Size;
  afterSize: Size | null;
}

export function CompareViewer({
  beforeUrl,
  afterUrl,
  beforeSize,
  afterSize,
}: CompareViewerProps) {
  const [split, setSplit] = useState(50);

  return (
    <div className="px-3 pb-3 pt-14 sm:px-4 sm:pb-4 sm:pt-16">
      <div
        dir="ltr"
        className="relative mx-auto w-fit max-w-full select-none overflow-hidden rounded-2xl ring-1 ring-stage-foreground/15 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-accent"
      >
        {afterUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={afterUrl}
              alt="الصورة بعد التحسين"
              draggable={false}
              className="block h-auto max-h-[54vh] w-auto max-w-full sm:max-h-[60vh]"
            />
            <div
              className="absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={beforeUrl}
                alt="الصورة الأصلية قبل التحسين"
                draggable={false}
                className="h-full w-full object-cover"
              />
            </div>

            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0"
              style={{ left: `${split}%` }}
            >
              <div className="absolute inset-y-0 -left-px w-0.5 bg-stage-foreground/90" />
              <div className="absolute left-0 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-accent-foreground shadow-[0_6px_20px_rgba(0,0,0,0.45)] ring-1 ring-stage-foreground/30">
                <ChevronsLeftRight className="size-5" />
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={split}
              onChange={(event) => setSplit(Number(event.target.value))}
              aria-label="اسحب لمقارنة الصورة الأصلية مع الصورة المحسّنة"
              aria-valuetext={`${Math.round(split)}٪ من الصورة الأصلية`}
              className="absolute inset-0 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0"
            />

            <span
              dir="rtl"
              className="pointer-events-none absolute left-3 top-3 rounded-full bg-foreground/75 px-2.5 py-1 text-xs font-semibold text-stage-foreground backdrop-blur-sm"
            >
              قبل
            </span>
            <span
              dir="rtl"
              className="pointer-events-none absolute right-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground"
            >
              بعد
            </span>
          </>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={beforeUrl}
            alt="معاينة الصورة الأصلية"
            draggable={false}
            className="block h-auto max-h-[54vh] w-auto max-w-full sm:max-h-[60vh]"
          />
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-sm text-stage-foreground/60">
        <span className="tabular-nums">
          قبل:{" "}
          <span dir="ltr" className="text-stage-foreground/90">
            {beforeSize.width}×{beforeSize.height}
          </span>
        </span>
        <span className="tabular-nums text-stage-foreground">
          {afterSize ? (
            <>
              بعد:{" "}
              <span dir="ltr" className="font-semibold">
                {afterSize.width}×{afterSize.height}
              </span>
            </>
          ) : (
            "جاري التحسين…"
          )}
        </span>
      </div>
    </div>
  );
}
