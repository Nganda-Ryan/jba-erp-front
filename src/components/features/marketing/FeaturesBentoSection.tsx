import { FEATURES } from "@/components/features/marketing/marketing-content";
import { Reveal } from "@/components/features/marketing/Reveal";

export function FeaturesBentoSection() {
  return (
    <section
      id="fonctionnalites"
      className="scroll-mt-20 bg-white dark:bg-gray-950"
    >
      <div className="px-4 py-12 sm:px-6 lg:py-16">
        <Reveal>
          <h2 className="max-w-[12ch] text-3xl font-bold tracking-tight text-gray-900 sm:text-5xl dark:text-white">
            {FEATURES.titleLine1}
            <br />
            {FEATURES.titleLine2}
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {FEATURES.cards.map((card, index) => (
            <Reveal key={card.title} delay={0.05 * index}>
              <article className="h-full rounded-2xl border border-[#e6ebf1] bg-[#fafbfc] p-6 dark:border-gray-800 dark:bg-gray-900">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-jba-orange uppercase">
                  {card.label}
                </p>
                <h3 className="mt-3 text-lg font-semibold tracking-tight text-gray-950 dark:text-white">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                  {card.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
