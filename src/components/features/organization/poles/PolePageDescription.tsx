import type { ReactNode } from "react";

import { PageBreadcrumbDescriptionSkeleton } from "@/components/common/PageBreadcrumb";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { t } from "@/i18n/t";
import type { CompetencyPoleDetailDto } from "@/types/dto/organization/competency-poles.dto";

export function PolePageDescriptionSkeleton() {
  return <PageBreadcrumbDescriptionSkeleton />;
}

export function PolePageDescription({
  pole,
  memberCount,
}: {
  pole: CompetencyPoleDetailDto;
  memberCount: number;
}): ReactNode {
  const departmentName = pole.department?.name ?? pole.departmentId;

  let leadNode: ReactNode = t("org.poles.leadUnset");
  if (pole.lead?.fullName) {
    leadNode = pole.lead.fullName;
  } else if (pole.leadUserId) {
    leadNode = <UserChip userId={pole.leadUserId} variant="name" />;
  }

  const memberCountLabel = t("org.poles.page.memberCount", undefined, {
    count: String(memberCount),
  });

  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <span>{departmentName}</span>
      <span aria-hidden>·</span>
      <span>
        {t("org.poles.page.breadcrumbCode", undefined, { code: pole.code })}
      </span>
      <span aria-hidden>·</span>
      <span className="inline-flex flex-wrap items-center gap-1">
        {t("org.poles.page.breadcrumbLead")}
        {leadNode}
      </span>
      <span aria-hidden>·</span>
      <span>{memberCountLabel}</span>
    </span>
  );
}