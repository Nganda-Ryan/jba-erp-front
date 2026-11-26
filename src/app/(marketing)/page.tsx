import type { Metadata } from "next";

import { FaqAccordion } from "@/components/features/marketing/FaqAccordion";
import { FeaturesBentoSection } from "@/components/features/marketing/FeaturesBentoSection";
import { MarketingHero } from "@/components/features/marketing/MarketingHero";
import { ModulesSection } from "@/components/features/marketing/ModulesSection";
import { MomentumStats } from "@/components/features/marketing/MomentumStats";

export const metadata: Metadata = {
  title: "JBA Digital : Portail interne",
  description:
    "Piloter l’agence sans relances du gérant : routine, présence, projets, finance et cockpit direction.",
};

export default function MarketingHomePage() {
  return (
    <>
      <MarketingHero />
      <FeaturesBentoSection />
      <ModulesSection />
      <MomentumStats />
      <FaqAccordion />
    </>
  );
}
