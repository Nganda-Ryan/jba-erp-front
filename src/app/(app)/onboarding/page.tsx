import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { PoleOnboardingPageClient } from "@/components/features/onboarding/PoleOnboardingPageClient";
import { t } from "@/i18n/t";

export default function OnboardingPage() {
  return (
    <div className="flex flex-col gap-4">
      <PageBreadcrumb
        pageTitle={t("onboarding.page.title")}
        showTrail={false}
        pageDescription={t("onboarding.page.description")}
      />
      <PoleOnboardingPageClient />
    </div>
  );
}