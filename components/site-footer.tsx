import Link from "next/link";
import { KeyRound } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border sm:mt-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="flex items-center gap-2.5">
          <BrandMark className="size-7" />
          <span>كوكو — معمل صورك على جهازك.</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <p>بدون رفع، بدون حساب، بدون علامة مائية.</p>
          <Link
            href="/owner"
            className="inline-flex items-center gap-1.5 rounded-full font-semibold text-foreground underline decoration-border decoration-2 underline-offset-4 transition-colors duration-150 ease-snap hover:text-accent hover:decoration-accent"
          >
            <KeyRound className="size-3.5" aria-hidden />
            For Owner
          </Link>
        </div>
      </div>
    </footer>
  );
}
