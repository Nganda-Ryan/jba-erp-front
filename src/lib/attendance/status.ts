import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck,
  FileQuestion,
  FilePen,
  Home,
  Hourglass,
  Palmtree,
  Send,
  XCircle,
} from "lucide-react";

import type { badgeVariants } from "@/components/ui/badge";
import type { VariantProps } from "class-variance-authority";

export type DomainStatusCode =
  | "PRESENT"
  | "LATE_NOTIFIED"
  | "LATE_UNNOTIFIED"
  | "ABSENT_NOTIFIED"
  | "ABSENT_UNNOTIFIED"
  | "ON_LEAVE"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"
  | "DECLARED"
  | "JUSTIFIED"
  | "UNJUSTIFIED"
  | "DRAFT"
  | "SUBMITTED"
  | "VALIDATED"
  | "TIMESHEET_REJECTED"
  | "EMPTY"
  | "INCOMPLETE"
  | "COMPLETE"
  | "OFFICE"
  | "REMOTE";

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export type DomainStatusDefinition = {
  labelKey: `status.${DomainStatusCode}`;
  tooltipKey: `status.${DomainStatusCode}.tooltip`;
  variant: BadgeVariant;
  icon: LucideIcon;
};

export const DOMAIN_STATUS_DEFINITIONS: Record<
  DomainStatusCode,
  DomainStatusDefinition
> = {
  PRESENT: {
    labelKey: "status.PRESENT",
    tooltipKey: "status.PRESENT.tooltip",
    variant: "success",
    icon: CheckCircle2,
  },
  LATE_NOTIFIED: {
    labelKey: "status.LATE_NOTIFIED",
    tooltipKey: "status.LATE_NOTIFIED.tooltip",
    variant: "warning",
    icon: Clock,
  },
  LATE_UNNOTIFIED: {
    labelKey: "status.LATE_UNNOTIFIED",
    tooltipKey: "status.LATE_UNNOTIFIED.tooltip",
    variant: "danger",
    icon: AlertTriangle,
  },
  ABSENT_NOTIFIED: {
    labelKey: "status.ABSENT_NOTIFIED",
    tooltipKey: "status.ABSENT_NOTIFIED.tooltip",
    variant: "warning",
    icon: AlertCircle,
  },
  ABSENT_UNNOTIFIED: {
    labelKey: "status.ABSENT_UNNOTIFIED",
    tooltipKey: "status.ABSENT_UNNOTIFIED.tooltip",
    variant: "danger",
    icon: XCircle,
  },
  ON_LEAVE: {
    labelKey: "status.ON_LEAVE",
    tooltipKey: "status.ON_LEAVE.tooltip",
    variant: "info",
    icon: Palmtree,
  },
  PENDING: {
    labelKey: "status.PENDING",
    tooltipKey: "status.PENDING.tooltip",
    variant: "muted",
    icon: Hourglass,
  },
  APPROVED: {
    labelKey: "status.APPROVED",
    tooltipKey: "status.APPROVED.tooltip",
    variant: "success",
    icon: CheckCircle2,
  },
  REJECTED: {
    labelKey: "status.REJECTED",
    tooltipKey: "status.REJECTED.tooltip",
    variant: "danger",
    icon: XCircle,
  },
  CANCELLED: {
    labelKey: "status.CANCELLED",
    tooltipKey: "status.CANCELLED.tooltip",
    variant: "muted",
    icon: XCircle,
  },
  DECLARED: {
    labelKey: "status.DECLARED",
    tooltipKey: "status.DECLARED.tooltip",
    variant: "warning",
    icon: FileQuestion,
  },
  JUSTIFIED: {
    labelKey: "status.JUSTIFIED",
    tooltipKey: "status.JUSTIFIED.tooltip",
    variant: "success",
    icon: FileCheck,
  },
  UNJUSTIFIED: {
    labelKey: "status.UNJUSTIFIED",
    tooltipKey: "status.UNJUSTIFIED.tooltip",
    variant: "danger",
    icon: AlertTriangle,
  },
  DRAFT: {
    labelKey: "status.DRAFT",
    tooltipKey: "status.DRAFT.tooltip",
    variant: "outline",
    icon: FilePen,
  },
  SUBMITTED: {
    labelKey: "status.SUBMITTED",
    tooltipKey: "status.SUBMITTED.tooltip",
    variant: "muted",
    icon: Send,
  },
  VALIDATED: {
    labelKey: "status.VALIDATED",
    tooltipKey: "status.VALIDATED.tooltip",
    variant: "success",
    icon: CheckCircle2,
  },
  TIMESHEET_REJECTED: {
    labelKey: "status.TIMESHEET_REJECTED",
    tooltipKey: "status.TIMESHEET_REJECTED.tooltip",
    variant: "danger",
    icon: XCircle,
  },
  EMPTY: {
    labelKey: "status.EMPTY",
    tooltipKey: "status.EMPTY.tooltip",
    variant: "danger",
    icon: AlertCircle,
  },
  INCOMPLETE: {
    labelKey: "status.INCOMPLETE",
    tooltipKey: "status.INCOMPLETE.tooltip",
    variant: "warning",
    icon: AlertTriangle,
  },
  COMPLETE: {
    labelKey: "status.COMPLETE",
    tooltipKey: "status.COMPLETE.tooltip",
    variant: "success",
    icon: CheckCircle2,
  },
  OFFICE: {
    labelKey: "status.OFFICE",
    tooltipKey: "status.OFFICE.tooltip",
    variant: "info",
    icon: Building2,
  },
  REMOTE: {
    labelKey: "status.REMOTE",
    tooltipKey: "status.REMOTE.tooltip",
    variant: "info",
    icon: Home,
  },
};

export function isDomainStatusCode(value: string): value is DomainStatusCode {
  return value in DOMAIN_STATUS_DEFINITIONS;
}

export function domainStatusDefinition(
  code: DomainStatusCode,
): DomainStatusDefinition {
  return DOMAIN_STATUS_DEFINITIONS[code];
}