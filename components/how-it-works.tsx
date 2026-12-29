import { Download, ImageUp, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";

const STEPS = [
  {
    number: "١",
    title: "ارفع صورتك",
    body: "اختر صورة من معرض جوالك أو اسحبها إلى الصفحة — JPEG أو PNG أو WebP.",
    icon: ImageUp,
  },
  {
    number: "٢",
    title: "يحسّنها كوكو تلقائيًا",
    body: "رفع دقة ذكي يوضّح الحواف والتفاصيل، مع ضبط الإضاءة والألوان دون مبالغة.",
    icon: Sparkles,
  },
  {
    number: "٣",
    title: "نزّلها بدقة 4K",
    body: "احفظ النتيجة في صور جوالك أو نزّلها كملف جاهز للمشاركة والطباعة.",
    icon: Download,
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="reveal mt-20 scroll-mt-24 sm:mt-28">
      <h2 className="text-balance font-display text-2xl font-extrabold sm:text-3xl">
        كيف يعمل كوكو؟
      </h2>

      <ol className="mt-6 grid overflow-hidden rounded-3xl border border-border bg-card sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className={cn(
              "p-6 sm:p-7",
              index > 0 && "border-t border-border sm:border-t-0 sm:border-s",
            )}
          >
            <div className="flex items-center justify-between gap-4">
              <span className="grid size-11 place-items-center rounded-xl bg-foreground text-stage-foreground">
                <step.icon className="size-5" aria-hidden />
              </span>
              <span aria-hidden className="font-display text-lg font-bold text-accent">
                {step.number}
              </span>
            </div>
            <h3 className="mt-5 font-display text-lg font-bold leading-snug">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
