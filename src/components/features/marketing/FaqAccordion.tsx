import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  FAQ_ITEMS,
  FAQ_SECTION,
} from "@/components/features/marketing/marketing-content";
import { Reveal } from "@/components/features/marketing/Reveal";

export function FaqAccordion() {
  return (
    <section id="faq" className="scroll-mt-20 bg-gray-50 dark:bg-gray-900">
      <div className="px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-jba-orange">
              <span className="size-1.5 rounded-full bg-jba-orange" aria-hidden />
              {FAQ_SECTION.eyebrow}
            </span>
            <h2 className="mt-5 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              {FAQ_SECTION.title}
            </h2>
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              {FAQ_SECTION.subtitle}
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <Accordion type="single" collapsible className="w-full">
              {FAQ_ITEMS.map((item, index) => (
                <AccordionItem key={item.question} value={`item-${index}`}>
                  <AccordionTrigger className="text-left text-base font-semibold text-gray-900 hover:no-underline dark:text-white">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
