import Link from "next/link";

import { Button } from "@/components/ui/button";
import { HERO } from "@/components/features/marketing/marketing-content";

export function MarketingHero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-white dark:bg-gray-950"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_15%_40%,rgba(242,140,40,0.12),transparent_65%)]" />

      <div className="relative z-10 grid items-center gap-12 px-4 pt-16 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-10 lg:pt-20 lg:pb-16">
        <div className="max-w-xl">
          <p className="text-sm font-semibold tracking-[0.14em] text-jba-orange uppercase">
            {HERO.brand}
          </p>
          <h1
            id="hero-heading"
            className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight text-gray-950 sm:text-5xl dark:text-white"
          >
            {HERO.titleLine1}
            <br />
            {HERO.titleLine2}
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-gray-600 dark:text-gray-300">
            {HERO.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={HERO.primaryHref}>{HERO.primaryCta}</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href={HERO.secondaryHref}>{HERO.secondaryCta}</a>
            </Button>
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="overflow-hidden rounded-2xl border border-[#e5edf5]/80 bg-white/80 p-6 shadow-[0_24px_48px_-28px_rgba(43,43,43,0.25)] dark:border-gray-800 dark:bg-gray-950/70">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-gray-400 uppercase">
              {HERO.pillarsLabel}
            </p>
            <ul className="mt-5 grid grid-cols-2 gap-3">
              {HERO.pillars.map((pillar) => (
                <li
                  key={pillar.title}
                  className="rounded-xl border border-[#eef2f6] bg-white px-4 py-4 dark:border-gray-800 dark:bg-gray-900"
                >
                  <p className="text-sm font-semibold text-gray-950 dark:text-white">
                    {pillar.title}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-gray-500">
                    {pillar.meta}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
