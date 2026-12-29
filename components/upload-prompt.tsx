"use client";

import Image from "next/image";
import { ImagePlus, ImageUp } from "lucide-react";
import { cn } from "@/lib/cn";

const DEMO_PHOTO = "/images/demo-photo.jpg";

interface UploadPromptProps {
  onPick: () => void;
  isDragging: boolean;
}

export function UploadPrompt({ onPick, isDragging }: UploadPromptProps) {
  return (
    <div className="grid items-center gap-6 px-4 py-6 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] sm:gap-10 sm:px-8 sm:py-8">
      <figure className="min-w-0">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-foreground ring-1 ring-stage-foreground/15">
          <Image
            src={DEMO_PHOTO}
            alt="مثال توضيحي: آلة تصوير قديمة على قماش كتان بجانب كوب خزفي وأغصان نبات — النصف الأيسر أقل وضوحًا والنصف الأيمن حاد التفاصيل"
            fill
            preload
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 640px) 420px, 94vw"
            className="object-cover"
          />

          <div aria-hidden className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
            <div className="relative h-full w-[200%]">
              <Image
                src={DEMO_PHOTO}
                alt=""
                fill
                loading="eager"
                sizes="(min-width: 640px) 420px, 94vw"
                className="object-cover blur-[2.5px] brightness-90 contrast-90 saturate-75"
              />
            </div>
          </div>

          <span
            aria-hidden
            className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-stage-foreground/70"
          />
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-foreground/75 px-2.5 py-1 text-xs font-semibold text-stage-foreground backdrop-blur-sm">
            قبل
          </span>
          <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
            بعد
          </span>
        </div>
        <figcaption className="mt-2.5 text-xs leading-5 text-stage-foreground/55">
          مثال توضيحي — النتيجة الفعلية تعتمد على صورتك.
        </figcaption>
      </figure>

      <div className="flex flex-col items-center text-center sm:items-start sm:text-start">
        <div
          className={cn(
            "grid size-12 place-items-center rounded-2xl border border-dashed border-stage-foreground/30 text-stage-foreground transition-colors duration-150 ease-snap",
            isDragging && "border-accent bg-accent text-accent-foreground",
          )}
        >
          <ImageUp className="size-5" aria-hidden />
        </div>

        <p className="mt-4 text-balance font-display text-2xl font-bold leading-snug text-stage-foreground sm:text-[1.7rem]">
          {isDragging ? "أفلت الصورة هنا" : "أضف صورتك هنا"}
        </p>
        <p className="mt-2 max-w-sm text-pretty text-sm leading-6 text-stage-foreground/70">
          اسحب الصورة وأفلتها، أو اخترها من جهازك. JPEG أو PNG أو WebP — وتبقى على
          جهازك.
        </p>

        <button
          type="button"
          onClick={onPick}
          className="mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-base font-semibold text-accent-foreground transition duration-150 ease-snap hover:brightness-95 active:scale-[0.98] focus-visible:outline-offset-4"
        >
          <ImagePlus className="size-5" aria-hidden />
          اختر صورة
        </button>
      </div>
    </div>
  );
}
