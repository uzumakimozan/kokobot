import { Check } from "lucide-react";

const HIGHLIGHTS = [
  "دقة حتى 3840 بكسل",
  "بدون حساب أو علامة مائية",
  "جاهزة للحفظ على الجوال",
];

export function Hero() {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 pb-8 pt-4 sm:px-6 sm:pb-10 sm:pt-8">
      <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-muted">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
        يعمل بالكامل داخل متصفحك — صورك لا تُرفع إلى أي خادم
      </p>

      <h1 className="mt-5 max-w-2xl text-balance font-display text-4xl font-extrabold leading-[1.15] sm:text-5xl lg:text-6xl">
        ارفع صورتك… ونزّلها بدقة <span className="text-accent">4K</span>
      </h1>

      <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
        كوكو يحسّن صورتك تلقائيًا: يرفع دقتها إلى 3840 بكسل، يوضّح التفاصيل، ويضبط
        الألوان — ثم تنزّلها على جوالك مباشرة.
      </p>

      <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-muted">
        {HIGHLIGHTS.map((item) => (
          <li key={item} className="flex items-center gap-1.5">
            <Check className="h-4 w-4 text-accent" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
