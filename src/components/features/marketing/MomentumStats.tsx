import { MarketingFullBleed } from "@/components/features/marketing/marketing-frame";
import { STATS } from "@/components/features/marketing/marketing-content";
import { Reveal } from "@/components/features/marketing/Reveal";

export function MomentumStats() {
  return (
    <MarketingFullBleed
      as="section"
      aria-labelledby="momentum-heading"
      className="bg-jba-charcoal text-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <Reveal>
          <p className="text-center text-[13px] font-medium text-jba-orange">
            {STATS.eyebrow}
          </p>
          <h2
            id="momentum-heading"
            className="mx-auto mt-4 max-w-3xl text-center text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            {STATS.title}
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.items.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              <p className="text-4xl font-semibold text-jba-orange">
                {item.value}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </MarketingFullBleed>
  );
}
