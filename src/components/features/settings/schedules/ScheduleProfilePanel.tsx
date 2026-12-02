"use client";

import { WorkingDaysPills } from "@/components/features/settings/schedules/WorkingDaysPills";
import { Badge } from "@/components/ui/badge";
import { t } from "@/i18n/t";
import {
  dailyCapacityHours,
  formatCapacityHours,
} from "@/lib/time/hhmm";
import type { ScheduleProfileDto } from "@/types/dto/organization/schedule-profile.dto";

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-foreground">{children}</dd>
    </div>
  );
}

function SectionCard({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-border bg-card ${className ?? ""}`}
    >
      <h3 className="border-b border-border px-3 py-2 text-sm font-semibold">
        {title}
      </h3>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 p-3 sm:grid-cols-3">
        {children}
      </dl>
    </section>
  );
}

export function ScheduleProfilePanel({
  profile,
  calendarCode,
}: {
  profile: ScheduleProfileDto;
  calendarCode: string | null;
}) {
  const capacity = dailyCapacityHours(
    profile.workStart,
    profile.lunchStart,
    profile.lunchEnd,
    profile.workEnd,
  );

  return (
    <div className="grid gap-3 p-1 md:grid-cols-2 md:p-0">
      <SectionCard title={t("schedules.profile.form.section.general")}>
        <Field label={t("schedules.profile.form.name")}>
          <span className="font-medium">{profile.name}</span>
        </Field>
        <Field label={t("schedules.profile.form.calendar")}>
          <Badge variant="secondary" className="font-normal">
            {calendarCode ?? profile.calendarId}
          </Badge>
        </Field>
        {typeof profile.assignmentCount === "number" ? (
          <Field label={t("schedules.profiles.col.assignments")}>
            {profile.assignmentCount}
          </Field>
        ) : null}
      </SectionCard>

      <SectionCard title={t("schedules.profile.form.section.hours")}>
        <Field label={t("schedules.profiles.col.workRange")}>
          {profile.workStart} – {profile.workEnd}
        </Field>
        <Field label={t("schedules.profile.form.lunchStart")}>
          {profile.lunchStart} – {profile.lunchEnd}
        </Field>
        <Field label={t("schedules.profiles.detail.capacity")}>
          <span className="font-semibold">
            {capacity != null ? formatCapacityHours(capacity) : "—"}
          </span>
        </Field>
      </SectionCard>

      <SectionCard title={t("schedules.profile.form.section.presence")}>
        <Field label={t("schedules.profile.form.presenceDeadline")}>
          {profile.presenceDeadline}
        </Field>
        <Field label={t("schedules.profile.form.n1CheckTime")}>
          {profile.n1CheckTime}
        </Field>
        <Field label={t("schedules.profile.form.pmoCheckTime")}>
          {profile.pmoTimesheetCheckTime}
        </Field>
      </SectionCard>

      <SectionCard
        title={t("schedules.profile.form.section.remote")}
        className="md:col-span-2"
      >
        <Field label={t("schedules.profile.form.remoteMax")}>
          {profile.remoteMaxDaysWeek}
        </Field>
        <Field label={t("schedules.profile.form.remotePingSla")}>
          {profile.remotePingSlaMin} min
        </Field>
        <Field label={t("schedules.profile.form.leaveNotice")}>
          {profile.leaveMinNoticeDays}
        </Field>
        <Field label={t("schedules.profile.form.remotePlanDay")}>
          {t(`schedules.day.${profile.remotePlanDeadlineDay}.full`)}
        </Field>
        <Field label={t("schedules.profile.form.remoteBlockDemo")}>
          {profile.remoteBlockOnClientDemo
            ? t("schedules.profiles.detail.yes")
            : t("schedules.profiles.detail.no")}
        </Field>
        <Field
          label={t("schedules.profiles.detail.blockedDays")}
          className="col-span-2 sm:col-span-1"
        >
          {profile.remoteBlockedWeekdaysJson.length > 0 ? (
            <WorkingDaysPills days={profile.remoteBlockedWeekdaysJson} />
          ) : (
            t("schedules.profiles.detail.none")
          )}
        </Field>
      </SectionCard>
    </div>
  );
}
