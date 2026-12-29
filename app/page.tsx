import { EnhancerStudio } from "@/components/enhancer-studio";
import { FaqSection } from "@/components/faq-section";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
          <EnhancerStudio />
          <HowItWorks />
          <FaqSection />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
