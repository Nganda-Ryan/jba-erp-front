import { MODULES } from "@/components/features/marketing/marketing-content";
import { Reveal } from "@/components/features/marketing/Reveal";

export function ModulesSection() {
  return (
    <section id="modules" className="scroll-mt-20 bg-white dark:bg-gray-950">
      <div className="px-4 py-12 sm:px-6 lg:py-16">
        <Reveal>
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-jba-orange">
            <span className="size-1.5 rounded-full bg-jba-orange" aria-hidden />
            {MODULES.eyebrow}
          </span>
          <h2 className="mt-5 max-w-2xl text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
            {MODULES.title}
          </h2>
          <p className="mt-4 max-w-2xl text-base text-gray-600 dark:text-gray-300">
            {MODULES.subtitle}
          </p>
        </Reveal>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.items.map((module, index) => (
            <Reveal key={module.id} delay={0.04 * index}>
              <article className="min-h-40 overflow-hidden rounded-2xl bg-jba-charcoal p-5 text-white">
                <h3 className="text-xl font-bold tracking-tight">
                  {module.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  {module.text}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
