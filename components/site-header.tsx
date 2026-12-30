import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="#studio"
          className="inline-flex items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <BrandMark />
          <span className="font-display text-xl font-extrabold leading-none">كوكو</span>
          <span
            dir="ltr"
            className="rounded-md border border-border bg-card px-1.5 py-0.5 text-[11px] font-semibold leading-none tracking-wider text-muted"
          >
            4K
          </span>
        </a>

        <nav aria-label="التنقل الرئيسي" className="flex items-center gap-1 sm:gap-3">
          <a
            href="#how"
            className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted transition-colors duration-150 ease-snap hover:text-foreground sm:inline-block"
          >
            كيف يعمل
          </a>
          <a
            href="#faq"
            className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted transition-colors duration-150 ease-snap hover:text-foreground sm:inline-block"
          >
            الأسئلة
          </a>
          <Link
            href="/owner"
            aria-label="For Owner"
            title="For Owner"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 text-sm font-semibold text-foreground transition-colors duration-150 ease-snap hover:border-accent hover:text-accent active:scale-[0.98]"
          >
            <KeyRound className="size-4 text-accent" aria-hidden />
            <span className="hidden sm:inline">For Owner</span>
          </Link>
          <a
            href="#studio"
            className="group inline-flex items-center gap-2 rounded-full bg-foreground py-1.5 pe-1.5 ps-4 text-sm font-semibold text-background transition-colors duration-150 ease-snap hover:bg-foreground/90 active:scale-[0.98]"
          >
            ابدأ الآن
            <span
              aria-hidden
              className="grid size-7 place-items-center rounded-full bg-accent text-accent-foreground transition-transform duration-200 ease-snap group-hover:-translate-x-0.5"
            >
              <ArrowLeft className="size-4" />
            </span>
          </a>
        </nav>
      </div>
    </header>
  );
}
