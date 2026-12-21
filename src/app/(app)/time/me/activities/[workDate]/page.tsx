"use client";

import { useState } from "react";
import { CalendarDays, Clock, Pencil } from "lucide-react";
import { useParams } from "next/navigation";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DetailCard, DetailFieldRow } from "@/components/cards/detail-ui";
import { DailyActivitiesDayForm } from "@/components/features/time/timesheets/DailyActivitiesDayForm";
import { DailyActivitiesList } from "@/components/features/time/timesheets/DailyActivitiesList";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyDailyTimesheet } from "@/hooks/useDailyTimesheets";
import { useCan } from "@/hooks/useCan";
import { usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { formatBusinessDate, formatBusinessDateTime } from "@/lib/time";
import { useSessionUser } from "@/store/sessionUserStore";

const BUSINESS_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function DailyActivitiesDaySkeleton() {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label={t("layout.loading")}>
      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2.5 border-b border-border bg-muted px-4 py-2">
          <Skeleton className="size-7 rounded-md" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 lg:grid-cols-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </section>
      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2.5 border-b border-border bg-muted px-4 py-2">
          <Skeleton className="size-7 rounded-md" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="space-y-2 p-2">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </section>
    </div>
  );
}

export default function DailyActivitiesDayPage() {
  const params = useParams<{ workDate: string }>();
  const session = useSessionUser();
  const permissionsLoaded = usePermissionsLoaded();
  const canWrite = useCan(CATALOG_PERMISSION.timesheetsWrite);
  const rawDate = typeof params.workDate === "string" ? params.workDate : "";
  const workDate = BUSINESS_DATE_PATTERN.test(rawDate) ? rawDate : "";
  const ready = Boolean(session?.userId) && permissionsLoaded && Boolean(workDate);

  const query = useMyDailyTimesheet(workDate || null, ready);
  const day = query.data?.error ? null : (query.data?.data ?? null);
  const denied =
    query.data?.code === ErrorCode.RESOURCE_FORBIDDEN ||
    query.data?.code === ErrorCode.PERMISSION_DENIED;
  const missing = query.data?.code === ErrorCode.RESOURCE_NOT_FOUND;
  const loadError =
    query.data?.error === true && !denied && !missing
      ? getApiErrorMessage(query.data, t("errors.timesheets.load"))
      : query.isError
        ? t("errors.timesheets.load")
        : null;

  const isLoading = !ready || query.isPending;
  const activities = day?.activities ?? [];
  const locked = Boolean(day?.locked);
  const [editing, setEditing] = useState<boolean | null>(null);
  const isEditing =
    canWrite && !locked && (editing ?? (!isLoading && !loadError && activities.length === 0));
  const timeZone = session?.timezone ?? "UTC";

  return (
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={t("timesheets.daily.detailTitle")}
        pageDescription={
          workDate ? formatBusinessDate(workDate) : t("timesheets.daily.pageDescription")
        }
        titleLoading={isLoading}
        trailPlacement="top"
        trail={[
          { label: t("time.me.tab.activities"), href: "/time/me?tab=activities" },
        ]}
        actions={
          !isEditing && canWrite && day && !locked ? (
            <Button type="button" onClick={() => setEditing(true)}>
              <Pencil size={16} aria-hidden />
              {t("timesheets.daily.edit")}
            </Button>
          ) : null
        }
      />

      <Guard
        loaded={!isLoading}
        allowed={!denied}
        loading={<DailyActivitiesDaySkeleton />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {!workDate ? (
          <p className="text-sm text-destructive" role="alert">
            {t("timesheets.daily.notFound")}
          </p>
        ) : null}

        {loadError ? (
          <p className="text-sm text-destructive" role="alert">
            {loadError}
          </p>
        ) : null}

        {workDate && !loadError && isEditing ? (
          <DailyActivitiesDayForm
            key={workDate}
            workDate={workDate}
            onSaved={() => setEditing(false)}
            onCancel={() => setEditing(false)}
          />
        ) : null}

        {workDate && !loadError && !isEditing ? (
          <>
            {day ? (
              <DetailCard
                title={t("timesheets.daily.infoTitle")}
                icon={CalendarDays}
                contentColumns={2}
              >
                <DetailFieldRow
                  icon={CalendarDays}
                  label={t("timesheets.col.date")}
                  value={formatBusinessDate(day.workDate)}
                />
                <DetailFieldRow
                  icon={Clock}
                  label={t("timesheets.col.totalHours")}
                  value={`${day.totalHours} h`}
                />
                <DetailFieldRow
                  icon={CalendarDays}
                  label={t("timesheets.daily.state")}
                  value={
                    day.locked
                      ? t("timesheets.daily.stateLocked")
                      : t("timesheets.daily.stateOpen")
                  }
                />
                <DetailFieldRow
                  icon={Clock}
                  label={t("timesheets.daily.updatedAt")}
                  value={formatBusinessDateTime(day.updatedAt, timeZone)}
                />
              </DetailCard>
            ) : null}

            <DetailCard
              title={t("timesheets.daily.activitiesTitle")}
              icon={Clock}
              contentLayout="list"
            >
              <DailyActivitiesList
                activities={activities}
                timeZone={timeZone}
                emptyMessage={
                  missing || !day
                    ? t("timesheets.daily.notFound")
                    : t("timesheets.daily.empty")
                }
              />
            </DetailCard>

            {locked ? (
              <p className="text-sm text-muted-foreground" role="status">
                {t("timesheets.daily.locked")}
              </p>
            ) : null}
          </>
        ) : null}
      </Guard>
    </div>
  );
}
