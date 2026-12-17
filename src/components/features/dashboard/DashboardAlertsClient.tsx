"use client";

import Link from "next/link";
import { AlertTriangle, Clock, FileWarning } from "lucide-react";
import { useMemo } from "react";

import {
  DashboardKpiStrip,
  type DashboardKpiItem,
} from "@/components/dashboard/shared/DashboardKpiStrip";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePilotageDashboard } from "@/hooks/usePilotageDashboard";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { formatShortDate } from "@/lib/utils";
import type {
  PilotageAbsenceAlertDto,
  PilotageDisciplineAlertDto,
} from "@/types/dto/pilotage/pilotage-dashboard.dto";

function disciplineReasonLabels(reasons: PilotageDisciplineAlertDto["reasons"]) {
  return reasons.map((reason) =>
    reason === "LATE_UNNOTIFIED_THRESHOLD"
      ? t("pilotage.discipline.reason.late")
      : t("pilotage.discipline.reason.timesheet"),
  );
}

function absenceKindLabel(kind: PilotageAbsenceAlertDto["kind"]) {
  if (kind === "ATTENDANCE_UNJUSTIFIED") return t("pilotage.absence.kind.attendance");
  if (kind === "JUSTIFICATION_OVERDUE") return t("pilotage.absence.kind.overdue");
  return t("pilotage.absence.kind.unjustified");
}

function leadLabel(leadFullName: string | null) {
  return leadFullName ?? t("pilotage.lead.unset");
}

export function DashboardAlertsClient() {
  const query = usePilotageDashboard();
  const dashboard = query.data?.error ? null : query.data?.data;
  const loadError =
    query.data?.error === true
      ? getApiErrorMessage(query.data, t("errors.pilotage.load"))
      : query.isError
        ? t("errors.pilotage.load")
        : null;

  const disciplineColumns = useMemo(
    (): TableColumn<PilotageDisciplineAlertDto>[] => [
      {
        key: "fullName",
        label: t("pilotage.discipline.col.person"),
        priority: "high",
        render: (_value, row) => (
          <Link className="font-medium hover:underline" href={`/people/${row.userId}`}>
            {row.fullName}
          </Link>
        ),
      },
      {
        key: "leadFullName",
        label: t("pilotage.discipline.col.lead"),
        render: (_value, row) => leadLabel(row.leadFullName),
      },
      {
        key: "lateUnnotifiedCount",
        label: t("pilotage.discipline.col.late"),
        render: (_value, row) => row.lateUnnotifiedCount,
      },
      {
        key: "missingTimesheetDaysCount",
        label: t("pilotage.discipline.col.timesheet"),
        render: (_value, row) => row.missingTimesheetDaysCount,
      },
      {
        key: "reasons",
        label: t("pilotage.discipline.col.reasons"),
        render: (_value, row) => (
          <div className="flex flex-wrap gap-1">
            {disciplineReasonLabels(row.reasons).map((label) => (
              <Badge key={label} variant="secondary">
                {label}
              </Badge>
            ))}
          </div>
        ),
      },
    ],
    [],
  );

  const absenceRows = useMemo(() => {
    if (!dashboard) return [];
    return dashboard.absenceAlerts.map((row, index) => ({
      ...row,
      rowId: `${row.userId}-${row.kind}-${row.workDate ?? "na"}-${row.absenceId ?? index}`,
    }));
  }, [dashboard]);

  const absenceColumns = useMemo(
    (): TableColumn<PilotageAbsenceAlertDto & { rowId: string }>[] => [
      {
        key: "fullName",
        label: t("pilotage.absence.col.person"),
        priority: "high",
        render: (_value, row) => (
          <Link className="font-medium hover:underline" href={`/people/${row.userId}`}>
            {row.fullName}
          </Link>
        ),
      },
      {
        key: "leadFullName",
        label: t("pilotage.absence.col.lead"),
        render: (_value, row) => leadLabel(row.leadFullName),
      },
      {
        key: "workDate",
        label: t("pilotage.absence.col.date"),
        render: (_value, row) =>
          formatShortDate(row.workDate, t("pilotage.lead.unset")),
      },
      {
        key: "kind",
        label: t("pilotage.absence.col.kind"),
        render: (_value, row) => (
          <Badge
            variant={
              row.kind === "JUSTIFICATION_OVERDUE" || row.kind === "ATTENDANCE_UNJUSTIFIED"
                ? "danger"
                : "secondary"
            }
          >
            {absenceKindLabel(row.kind)}
          </Badge>
        ),
      },
    ],
    [],
  );

  const kpiItems = useMemo((): DashboardKpiItem[] => {
    if (!dashboard) return [];
    return [
      {
        id: "discipline",
        label: t("pilotage.kpi.discipline"),
        value: dashboard.disciplineAlerts.length,
        icon: Clock,
        tone: dashboard.disciplineAlerts.length > 0 ? "warning" : "success",
      },
      {
        id: "absence",
        label: t("pilotage.kpi.absence"),
        value: dashboard.absenceAlerts.length,
        icon: AlertTriangle,
        tone: dashboard.absenceAlerts.length > 0 ? "danger" : "success",
      },
    ];
  }, [dashboard]);

  return (
    <div className="space-y-4">
      {loadError ? (
        <p className="text-sm text-destructive" role="alert">
          {loadError}
        </p>
      ) : null}

      <DashboardKpiStrip items={kpiItems} isLoading={query.isPending} />

      {dashboard ? (
        <p className="text-sm text-muted-foreground">
          {t("pilotage.period", undefined, {
            start: formatShortDate(dashboard.startDate),
            end: formatShortDate(dashboard.endDate),
            month: dashboard.month,
          })}
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileWarning className="size-5" aria-hidden />
            {t("pilotage.discipline.title")}
          </CardTitle>
          <CardDescription>{t("pilotage.discipline.hint")}</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveTable
            keyField="userId"
            columns={disciplineColumns}
            data={dashboard?.disciplineAlerts ?? []}
            isLoading={query.isPending}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="size-5" aria-hidden />
            {t("pilotage.absence.title")}
          </CardTitle>
          <CardDescription>{t("pilotage.absence.hint")}</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveTable
            keyField="rowId"
            columns={absenceColumns}
            data={absenceRows}
            isLoading={query.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}