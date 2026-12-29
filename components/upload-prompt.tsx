"use client";

import { ImagePlus, ImageUp } from "lucide-react";
import { cn } from "@/lib/cn";

interface UploadPromptProps {
  onPick: () => void;
  isDragging: boolean;
}

export function UploadPrompt({ onPick, isDragging }: UploadPromptProps) {
  return (
    <div className="relative flex min-h-[330px] flex-col items-center justify-center px-6 py-14 text-center sm:min-h-[420px]">
      <div aria-hidden className="pointer-events-none absolute inset-4">
        <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-stage-foreground/20" />
        <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-stage-foreground/20" />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-stage-foreground/20" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-stage-foreground/20" />
      </div>

      <div
        className={cn(
          "grid h-16 w-16 place-items-center rounded-2xl border border-dashed border-stage-foreground/30 text-stage-foreground transition-colors",
          isDragging && "border-accent text-accent",
        )}
      >
        <ImageUp className="h-7 w-7" aria-hidden />
      </div>

      <p className="mt-5 text-balance font-display text-2xl font-bold text-stage-foreground sm:text-3xl">
        {isDragging ? "أفلت الصورة هنا" : "أضف صورتك هنا"}
      </p>
      <p className="mt-2 max-w-sm text-pretty text-sm leading-relaxed text-stage-foreground/70">
        اسحب الصورة وأفلتها، أو اخترها من جهازك. JPEG أو PNG أو WebP — وتبقى على
        جهازك.
      </p>

      <button
        type="button"
        onClick={onPick}
        className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 text-base font-semibold text-accent-foreground transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
      >
        <ImagePlus className="h-5 w-5" aria-hidden />
        اختر صورة
      </button>
    </div>
  );
}
