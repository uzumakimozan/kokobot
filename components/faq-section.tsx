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
    <section id="faq" className="reveal mt-20 scroll-mt-24 sm:mt-28">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.6fr)] lg:gap-14">
        <div>
          <h2 className="text-balance font-display text-2xl font-extrabold sm:text-3xl">
            أسئلة شائعة
          </h2>
          <p className="mt-3 max-w-xs text-pretty text-sm leading-6 text-muted">
            كل ما تحتاج معرفته قبل تحسين أول صورة.
          </p>
        </div>

        <div className="border-t border-border">
          {QUESTIONS.map((item) => (
            <details key={item.question} className="group border-b border-border">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-4 text-base font-semibold leading-7 transition-colors duration-150 ease-snap hover:text-accent focus-visible:outline-offset-4 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                {item.question}
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-full border border-border text-muted transition duration-200 ease-snap group-open:rotate-45 group-open:border-accent group-open:text-accent"
                >
                  <Plus className="size-4" />
                </span>
              </summary>
              <p className="max-w-2xl pb-5 pe-10 text-pretty text-sm leading-7 text-muted">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
