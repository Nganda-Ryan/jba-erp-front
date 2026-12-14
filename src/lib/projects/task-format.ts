import type { VariantProps } from "class-variance-authority";

import { badgeVariants } from "@/components/ui/badge";
import { t } from "@/i18n/t";
import type { TaskStatusDto } from "@/types/dto/projects/tasks.dto";

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

const STATUS_VARIANT: Record<TaskStatusDto, BadgeVariant> = {
  BACKLOG: "muted",
  TODO: "muted",
  IN_PROGRESS: "info",
  IN_REVIEW: "warning",
  DONE: "success",
  IN_TEST: "info",
  ACCEPTED: "success",
};

export function taskStatusLabel(status: TaskStatusDto): string {
  return t(`projects.tasks.status.${status}`);
}

export function taskStatusBadgeVariant(status: TaskStatusDto): BadgeVariant {
  return STATUS_VARIANT[status];
}