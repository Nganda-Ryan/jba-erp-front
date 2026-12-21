"use client";

import {
  CalendarDays,
  Clock,
  User,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DetailCard, DetailFieldRow } from "@/components/cards/detail-ui";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useMonthlyTimesheet } from "@/hooks/useDailyTimesheets";
import { usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import type { FrMessageKey } from "@/i18n/fr";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { formatBusinessDateTime } from "@/lib/time";
import {
  monthlyDayKindBadgeVariant,
  monthlyDayKindLabel,
} from "@/lib/timesheets/daily-activity-status-label";
import { formatShortDate } from "@/lib/utils";
import { useSessionUser } from "@/store/sessionUserStore";
import type { MonthlyTimesheetDayDto } from "@/types/dto/timesheets/daily-timesheets.dto";

function absenceStatusLabel(value: string | null): string {
  if (!value) return t("timesheets.unset");
  if (value === "DECLARED" || value === "JUSTIFIED" || value === "UNJUSTIFIED") {
    return t(`status.${value}` as FrMessageKey);
  }
  return value;
}

const dayColumns: TableColumn<MonthlyTimesheetDayDto>[] = [
  {
    key: "workDate",
    label: t("timesheets.col.date"),
    priority: "high",
    render: (_v, row) => formatShortDate(row.workDate, t("timesheets.unset")),
  },
  {
    key: "kind",
    label: t("timesheets.col.status"),
    priority: "high",
    render: (_v, row) => (
      <Badge variant={monthlyDayKindBadgeVariant(row.kind)}>
        {monthlyDayKindLabel(row.kind)}
      </Badge>
    ),
  },
  {
    key: "workedHours",
    label: t("timesheets.col.hours"),
    render: (_v, row) => `${row.workedHours} h`,
  },
  {
    key: "expectedHours",
    label: t("timesheets.col.capacity"),
    render: (_v, row) => `${row.expectedHours} h`,
  },
  {
    key: "leaveLabel",
    label: t("timesheets.monthly.leave"),
    render: (_v, row) => row.leaveLabel ?? t("timesheets.unset"),
  },
  {
    key: "absenceLabel",
    label: t("timesheets.monthly.absence"),
    render: (_v, row) => absenceStatusLabel(row.absenceLabel),
  },
];

function MonthlyTimesheetDetailSkeleton() {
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
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </section>
      <ResponsiveTable
        columns={dayColumns}
        data={[]}
        keyField="id"
        isLoading
        showSearch={false}
        showResultCount={false}
      />
    </div>
  );
}

export default function MonthlyTimesheetDetailPage() {
  const params = useParams<{ sheetId: string }>();
  const router = useRouter();
  const session = useSessionUser();
  const permissionsLoaded = usePermissionsLoaded();
  const sheetId = typeof params.sheetId === "string" ? params.sheetId : "";
  const ready = Boolean(session?.userId) && permissionsLoaded && Boolean(sheetId);
  const query = useMonthlyTimesheet(sheetId, ready);
  const sheet = query.data?.error ? null : (query.data?.data ?? null);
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
  const days = sheet?.days ?? [];
  const timeZone = session?.timezone ?? "UTC";

  return (
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={
          sheet
            ? `${t("timesheets.monthly.detail")} ${sheet.month}`
            : t("timesheets.monthly.detail")
        }
        pageDescription={t("timesheets.monthly.pageDescription")}
        titleLoading={isLoading}
        trailPlacement="top"
        trail={[{ label: t("time.me.tab.timesheets"), href: "/time/me?tab=timesheets" }]}
      />
      <Guard
        loaded={!isLoading}
        allowed={!denied}
        loading={<MonthlyTimesheetDetailSkeleton />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {missing ? (
          <p className="text-sm text-destructive" role="alert">
            {t("errors.timesheets.load")}
          </p>
        ) : null}
        {loadError ? (
          <p className="text-sm text-destructive" role="alert">
            {loadError}
          </p>
        ) : null}
        {sheet ? (
          <>
            <DetailCard title={t("timesheets.monthly.detail")} icon={CalendarDays} contentColumns={2}>
              <DetailFieldRow
                icon={User}
                label={t("timesheets.monthly.collaborator")}
                value={sheet.userFullName ?? t("timesheets.unset")}
              />
              <DetailFieldRow
                icon={CalendarDays}
                label={t("timesheets.monthly.month")}
                value={sheet.month}
              />
              <DetailFieldRow
                icon={Clock}
                label={t("timesheets.col.totalHours")}
                value={`${sheet.workedHours} h`}
              />
              <DetailFieldRow
                icon={Clock}
                label={t("timesheets.monthly.expectedHours")}
                value={`${sheet.expectedHours} h`}
              />
              <DetailFieldRow
                icon={CalendarDays}
                label={t("timesheets.monthly.leave")}
                value={String(sheet.leaveDays)}
              />
              <DetailFieldRow
                icon={CalendarDays}
                label={t("timesheets.monthly.absence")}
                value={String(sheet.absenceDays)}
              />
              <DetailFieldRow
                icon={CalendarDays}
                label={t("timesheets.monthly.missing")}
                value={String(sheet.missingDays)}
              />
              <DetailFieldRow
                icon={CalendarDays}
                label={t("timesheets.monthly.incomplete")}
                value={String(sheet.incompleteDays)}
              />
              <DetailFieldRow
                icon={Clock}
                label={t("timesheets.monthly.generatedAt")}
                value={formatBusinessDateTime(sheet.generatedAt, timeZone)}
              />
            </DetailCard>
            <DetailCard title={t("timesheets.monthly.daysTitle")} icon={CalendarDays} contentLayout="list">
              <ResponsiveTable
                columns={dayColumns}
                data={days}
                keyField="id"
                showSearch={false}
                showResultCount={false}
                onRowClick={(row) => router.push(`/time/me/activities/${row.workDate}`)}
                pagination={{
                  totalItems: days.length,
                  currentPage: 1,
                  pageSize: Math.max(days.length, 1),
                  onPageChange: () => undefined,
                  onPageSizeChange: () => undefined,
                  hidePagination: true,
                }}
              />
            </DetailCard>
          </>
        ) : null}
      </Guard>
    </div>
  );
}
