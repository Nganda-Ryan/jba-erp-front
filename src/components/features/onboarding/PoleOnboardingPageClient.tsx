"use client";

import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { DetailCard } from "@/components/cards/detail-ui";
import { PoleEntityDocuments } from "@/components/features/organization/poles/PoleEntityDocuments";
import { ProjectDocumentListSkeleton } from "@/components/features/projects/ProjectDocumentListSkeleton";
import { useMyPoleResources } from "@/hooks/useMyPoleResources";
import { t } from "@/i18n/t";
import { Paperclip } from "lucide-react";

export function PoleOnboardingPageClient() {
  const {
    poleId,
    poleLabel,
    canManagePoleDocuments,
    hasPole,
    isLoading,
  } = useMyPoleResources();

  if (isLoading) {
    return (
      <DetailCard
        title={t("onboarding.page.title")}
        icon={Paperclip}
        contentLayout="list"
      >
        <div role="status" aria-label={t("onboarding.loading")}>
          <ProjectDocumentListSkeleton />
        </div>
      </DetailCard>
    );
  }

  if (!hasPole || !poleId) {
    return (
      <EmptyStatePanel message={t("people.onboarding.noPoleDocuments")} />
    );
  }

  return (
    <div className="space-y-4">
      <PoleEntityDocuments
        poleId={poleId}
        canWrite={canManagePoleDocuments}
        enabled
        titleOverride={
          poleLabel
            ? t("people.onboarding.poleDocumentsTitle", undefined, {
                pole: poleLabel,
              })
            : undefined
        }
      />
    </div>
  );
}