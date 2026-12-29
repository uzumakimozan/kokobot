export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6 sm:py-6">
      <a
        href="#studio"
        className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <span
          aria-hidden
          className="grid h-8 w-8 place-items-center rounded-[10px] bg-foreground"
        >
          <span className="h-3 w-3 rounded-[3px] bg-accent" />
        </span>
        <span className="font-display text-2xl font-extrabold leading-none">كوكو</span>
        <span className="rounded-full border border-border px-2 py-0.5 text-sm font-semibold text-muted">
          4K
        </span>
      </a>

      <nav aria-label="التنقل الرئيسي" className="flex items-center gap-5">
        <a
          href="#how"
          className="hidden rounded-lg text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:inline"
        >
          كيف يعمل
        </a>
        <a
          href="#faq"
          className="hidden rounded-lg text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:inline"
        >
          الأسئلة
        </a>
        <a
          href="#studio"
          className="rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          ابدأ الآن
        </a>
      </nav>
    </header>
  );
}
