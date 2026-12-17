"use client";

import Link from "next/link";
import { Hourglass } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAttendanceToday } from "@/hooks/useAttendance";
import { t } from "@/i18n/t";
import { attendanceBadgeCode } from "@/lib/attendance/badge";
import {
  domainStatusDefinition,
  isDomainStatusCode,
} from "@/lib/attendance/status";
import type { FrMessageKey } from "@/i18n/fr";

const pillClass = "h-6 gap-1 rounded-full px-2.5";

export default function PresenceChip() {
  const todayQuery = useAttendanceToday();
  const today =
    todayQuery.data && !todayQuery.data.error ? todayQuery.data.data : null;

  if (todayQuery.isPending && !today) {
    return <Skeleton className="h-6 w-24 rounded-full" />;
  }

  if (!today) return null;

  const declared = Boolean(today.declaredAt);
  const noticed = Boolean(today.lateNoticeAt);
  const badgeCode =
    declared || noticed ? attendanceBadgeCode(today.status) : null;
  const definition =
    badgeCode && isDomainStatusCode(badgeCode)
      ? domainStatusDefinition(badgeCode)
      : null;
  const Icon = definition?.icon ?? Hourglass;
  const label = definition
    ? t(definition.labelKey as FrMessageKey)
    : t("time.presence.chip.undeclared");
  const tooltip = definition
    ? t(definition.tooltipKey as FrMessageKey)
    : t("time.presence.chip.undeclaredHint");
  const variant = definition?.variant ?? "warning";

  return (
    <Link
      href="/time/me?tab=presence"
      className="inline-flex rounded-full focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      aria-label={t("time.presence.chip.aria", undefined, {
        status: label,
      })}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={variant} className={pillClass}>
            <Icon size={12} aria-hidden />
            <span>{label}</span>
          </Badge>
        </TooltipTrigger>
        <TooltipContent>{tooltip}</TooltipContent>
      </Tooltip>
    </Link>
  );
}
