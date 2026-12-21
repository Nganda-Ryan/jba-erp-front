"use client";

import type { ReactNode } from "react";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { t } from "@/i18n/t";
import { formatBusinessDateTime } from "@/lib/time";
import type { DailyActivityDto } from "@/types/dto/timesheets/daily-timesheets.dto";

export function DailyActivitiesList({
  activities,
  timeZone,
  emptyMessage,
  renderActions,
}: {
  activities: DailyActivityDto[];
  timeZone: string;
  emptyMessage?: string;
  renderActions?: (activity: DailyActivityDto) => ReactNode;
}) {
  if (activities.length === 0) {
    return (
      <p className="px-1 py-2 text-sm text-muted-foreground">
        {emptyMessage ?? t("timesheets.daily.empty")}
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {activities.map((activity) => {
        const actions = renderActions?.(activity);
        return (
          <li
            key={activity.id}
            className="rounded-lg border border-border bg-card px-3 py-2.5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {activity.taskTitle?.trim() || t("timesheets.taskUnset")}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {activity.projectName ?? t("timesheets.projectUnset")}
                  {" · "}
                  {activity.startTime} – {activity.endTime}
                  {" · "}
                  {activity.hours} h
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <DomainStatusBadge
                  code={
                    activity.status === "REJECTED"
                      ? "TIMESHEET_REJECTED"
                      : activity.status
                  }
                />
                {actions}
              </div>
            </div>

            <div className="mt-2 border-t border-border/70 pt-2">
              <RichTextContent
                html={activity.descriptionHtml}
                emptyMessage={t("timesheets.daily.noDescription")}
              />
            </div>

            {activity.rejectionReason ? (
              <p className="mt-2 rounded-md bg-destructive/10 px-2 py-1 text-xs text-destructive">
                {t("timesheets.detail.rejection")} : {activity.rejectionReason}
              </p>
            ) : null}

            {activity.validatedAt ? (
              <p className="mt-1 text-[11px] text-muted-foreground">
                {t("timesheets.daily.validatedAt")} ·{" "}
                {formatBusinessDateTime(activity.validatedAt, timeZone)}
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
