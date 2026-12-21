"use client";

import { Paperclip } from "lucide-react";

import { DetailCard } from "@/components/cards/detail-ui";
import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { PoleEntityDocuments } from "@/components/features/organization/poles/PoleEntityDocuments";
import { ProjectDocumentListSkeleton } from "@/components/features/projects/ProjectDocumentListSkeleton";
import { useMyPoleDocuments } from "@/hooks/useAttachments";
import { t } from "@/i18n/t";

export default function OnboardingPage() {
  const query = useMyPoleDocuments();
  const data = query.data?.error ? null : (query.data?.data ?? null);
  const pole = data?.pole ?? null;

  return (
    <div className="flex flex-col gap-4">
      <PageBreadcrumb
        pageTitle={t("onboarding.page.title")}
        showTrail={false}
        pageDescription={t("onboarding.page.description")}
      />

      {query.isPending ? (
        <DetailCard title={t("onboarding.page.title")} icon={Paperclip} contentLayout="list">
          <div role="status" aria-label={t("layout.loading")}>
            <ProjectDocumentListSkeleton />
          </div>
        </DetailCard>
      ) : !pole ? (
        <EmptyStatePanel message={t("people.onboarding.noPoleDocuments")} />
      ) : (
        <PoleEntityDocuments
          poleId={pole.id}
          canWrite={Boolean(data?.canWrite)}
          items={data?.items ?? []}
          titleOverride={t("people.onboarding.poleDocumentsTitle", undefined, { pole: pole.name })}
        />
      )}
    </div>
  );
}
