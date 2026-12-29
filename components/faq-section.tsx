import { Plus } from "lucide-react";

const QUESTIONS = [
  {
    question: "هل تُرفع صوري إلى الإنترنت؟",
    answer:
      "لا. كل شيء يحدث داخل متصفحك: تُقرأ الصورة من جهازك، وتُحسَّن على معالج جهازك، ثم تُنزَّل مباشرة. لا تُرسل إلى أي خادم ولا نحتفظ بأي نسخة.",
  },
  {
    question: "كيف يحسّن كوكو الصورة؟",
    answer:
      "نعيد بناء الصورة بأبعادها الجديدة بخوارزمية Catmull-Rom التي تحافظ على الحواف والتفاصيل، ثم نطبّق توضيحًا ذكيًا للتفاصيل مع ضبط تلقائي لمستويات الإضاءة والتشبّع اللوني.",
  },
  {
    question: "كم تستغرق المعالجة؟",
    answer:
      "عادةً من ثانية إلى ثلاث ثوانٍ حسب جهازك وحجم الصورة. الصور الكبيرة جدًا قد تحتاج وقتًا أطول قليلًا.",
  },
  {
    question: "ما الصيغ التي يمكنني رفعها؟",
    answer:
      "JPEG وPNG وWebP وأي صيغة يستطيع متصفحك عرضها. وعند التنزيل تختار بين JPG بحجم أصغر أو PNG بدون فقدان في الجودة.",
  },
  {
    question: "هل النتيجة بدقة 4K حقيقية؟",
    answer:
      "نعم؛ الضلع الأطول للصورة الناتجة يساوي 3840 بكسل. وكلما كانت الصورة الأصلية أكبر وأوضح، ظهرت التفاصيل أفضل بعد التحسين.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="mt-16 scroll-mt-6 sm:mt-24">
      <h2 className="text-balance font-display text-2xl font-extrabold sm:text-3xl">
        أسئلة شائعة
      </h2>
      <div className="mt-6 max-w-3xl">
        {QUESTIONS.map((item) => (
          <details key={item.question} className="group border-b border-border py-4 first:border-t">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
              {item.question}
              <Plus
                className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-45"
                aria-hidden
              />
            </summary>
            <p className="mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-muted">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
