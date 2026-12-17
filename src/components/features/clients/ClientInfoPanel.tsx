"use client";

import { Building2, CalendarClock, HeartPulse, User } from "lucide-react";

import { DetailCard, DetailFieldRow } from "@/components/cards/detail-ui";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { t } from "@/i18n/t";
import { formatClientHealthScore } from "@/lib/clients/client-format";
import { formatShortDate } from "@/lib/utils";
import type { ClientDto, ClientSummaryDto } from "@/types/dto/clients/clients.dto";

type ClientInfoPanelProps = {
  client: ClientDto | ClientSummaryDto;
};

export function ClientInfoPanel({ client }: ClientInfoPanelProps) {
  const summaryOnly = !("ownerId" in client);

  if (summaryOnly) {
    return (
      <DetailCard title={t("clients.detail.infoTitle")} icon={Building2}>
        <DetailFieldRow
          icon={Building2}
          label={t("clients.detail.field.name")}
          value={client.name}
        />
      </DetailCard>
    );
  }

  return (
    <DetailCard title={t("clients.detail.infoTitle")} icon={Building2} contentColumns={2}>
      <DetailFieldRow
        icon={Building2}
        label={t("clients.detail.field.name")}
        value={client.name}
      />
      <DetailFieldRow
        icon={User}
        label={t("clients.detail.field.owner")}
        value={
          client.ownerName ? (
            <UserChip user={{ fullName: client.ownerName }} />
          ) : (
            <span className="text-muted-foreground">
              {t("people.userChip.unavailable")}
            </span>
          )
        }
      />
      <DetailFieldRow
        icon={HeartPulse}
        label={t("clients.detail.field.health")}
        value={formatClientHealthScore(client.healthScore)}
      />
      <DetailFieldRow
        icon={CalendarClock}
        label={t("clients.detail.field.createdAt")}
        value={formatShortDate(client.createdAt, t("clients.date.unset"))}
      />
      <DetailFieldRow
        icon={CalendarClock}
        label={t("clients.detail.field.updatedAt")}
        value={formatShortDate(client.updatedAt, t("clients.date.unset"))}
      />
    </DetailCard>
  );
}