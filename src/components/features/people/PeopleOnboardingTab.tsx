"use client";

import { PoleEntityDocuments } from "@/components/features/organization/poles/PoleEntityDocuments";
import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { useMe } from "@/hooks/useMe";
import {
  useMyCompetencyPoleContext,
  useUserCompetencyPoleContext,
} from "@/hooks/useCompetencyPoleContext";
import type { PeopleUserOrgSource } from "@/hooks/usePeopleUserOrg";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

export function PeopleOnboardingTab({
  user,
  className,
}: {
  user: PeopleUserOrgSource;
  className?: string;
}) {
  const meQuery = useMe();
  const meId = meQuery.data?.data?.userId ?? null;
  const isSelf = meId === user.userId;

  const myPoleQuery = useMyCompetencyPoleContext({ enabled: isSelf });
  const userPoleQuery = useUserCompetencyPoleContext(user.userId, { enabled: !isSelf });
  const poleQuery = isSelf ? myPoleQuery : userPoleQuery;

  const context =
    poleQuery.data?.error || !poleQuery.data?.data ? null : poleQuery.data.data;
  const pole = context?.pole ?? null;
  const poleId = pole?.id ?? null;
  const poleLabel = pole?.name?.trim() || null;
  const canManagePoleDocuments = Boolean(
    isSelf && context?.canManageAttachments,
  );

  return (
    <div
      className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto", className)}
    >
      {poleId ? (
        <div className="space-y-2">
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
      ) : (
        <EmptyStatePanel message={t("people.onboarding.noPoleDocuments")} />
      )}
    </div>
  );
}