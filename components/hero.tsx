import { ArrowLeft, Check } from "lucide-react";

const HIGHLIGHTS = [
  "دقة حتى 3840 بكسل",
  "بدون حساب أو علامة مائية",
  "جاهزة للحفظ على الجوال",
];

export function Hero() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pb-12 sm:pt-14">
      <p className="flex items-start gap-2.5 text-sm font-medium leading-6 text-muted">
        <span
          aria-hidden
          className="mt-1.5 grid size-2.5 shrink-0 place-items-center rounded-full bg-accent/25"
        >
          <span className="size-1.5 rounded-full bg-accent" />
        </span>
        <span className="text-pretty">يعمل بالكامل داخل متصفحك — صورك لا تُرفع لأي خادم</span>
      </p>

      <h1 className="mt-5 max-w-3xl text-balance font-display text-[2rem] font-extrabold leading-[1.4] sm:text-5xl sm:leading-[1.35] lg:text-6xl lg:leading-[1.3]">
        ارفع صورتك، ونزّلها بدقة{" "}
        <span
          dir="ltr"
          className="inline-block -translate-y-0.5 rounded-xl bg-accent px-2.5 py-1 align-middle font-sans text-[0.82em] font-bold leading-none text-accent-foreground"
        >
          4K
        </span>
      </h1>

      <p className="mt-4 max-w-xl text-pretty text-base leading-7 text-muted sm:text-lg sm:leading-8">
        كوكو يحسّن صورتك تلقائيًا: يرفع دقتها إلى 3840 بكسل، يوضّح التفاصيل، ويضبط
        الألوان — ثم تنزّلها على جوالك مباشرة.
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4">
        <a
          href="#studio"
          className="group inline-flex items-center gap-2 rounded-full bg-foreground py-1.5 pe-1.5 ps-5 text-base font-semibold text-background transition-colors duration-150 ease-snap hover:bg-foreground/90 active:scale-[0.98]"
        >
          أضف صورتك
          <span
            aria-hidden
            className="grid size-8 place-items-center rounded-full bg-accent text-accent-foreground transition-transform duration-200 ease-snap group-hover:-translate-x-0.5"
          >
            <ArrowLeft className="size-4" />
          </span>
        </a>
        <a
          href="#how"
          className="rounded-full px-2 py-2 text-sm font-semibold text-muted underline decoration-border decoration-2 underline-offset-8 transition-colors duration-150 ease-snap hover:text-foreground hover:decoration-accent"
        >
          كيف يعمل كوكو؟
        </a>
      </div>

      <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-foreground/75">
        {HIGHLIGHTS.map((item) => (
          <li key={item} className="flex items-center gap-1.5">
            <Check className="size-4 text-accent" strokeWidth={2.5} aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
