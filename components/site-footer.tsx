import { BrandMark } from "@/components/brand-mark";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border sm:mt-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="flex items-center gap-2.5">
          <BrandMark className="size-7" />
          <span>كوكو — معمل صورك على جهازك.</span>
        </p>
        <p>بدون رفع، بدون حساب، بدون علامة مائية.</p>
      </div>
    </footer>
  );
}
