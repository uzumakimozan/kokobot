import { Download, ImageUp, Sparkles } from "lucide-react";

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
    <section id="how" className="mt-16 scroll-mt-6 sm:mt-24">
      <h2 className="text-balance font-display text-2xl font-extrabold sm:text-3xl">
        كيف يعمل كوكو؟
      </h2>
      <ol className="mt-6 grid gap-4 sm:grid-cols-3 sm:gap-6">
        {STEPS.map((step) => (
          <li key={step.title} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-background text-foreground">
                <step.icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="font-display text-lg font-bold text-accent">
                {step.number}
              </span>
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
