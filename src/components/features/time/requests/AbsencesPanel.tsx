"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { DrawerAbsenceDetail } from "@/components/features/time/requests/DrawerAbsenceDetail";
import { DrawerAbsenceForm } from "@/components/features/time/requests/DrawerAbsenceForm";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { useAbsenceList } from "@/hooks/useAbsences";
import { useEffectivePermissions } from "@/hooks/useMyPermissions";
import { useScheduleProfiles } from "@/hooks/useScheduleProfiles";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { canDeclareAbsenceForOthers } from "@/lib/absence/absence-actions";
import { toAbsenceDomainStatus } from "@/lib/absence/status";
import { formatAbsencePeriod, formatBusinessDateTime } from "@/lib/time";
import { useSessionUser } from "@/store/sessionUserStore";
import type { AbsenceDto } from "@/types/dto/absence/absences.dto";

type Mode = "self" | "team";

export function AbsencesPanel({ mode }: { mode: Mode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const permissions = useEffectivePermissions();

  const status = searchParams.get("status") ?? "";
  const page = Math.max(
    1,
    Number.parseInt(searchParams.get("page") ?? "1", 10) || 1,
  );
  const pageSize = Math.max(
    10,
    Number.parseInt(searchParams.get("limit") ?? "20", 10) || 20,
  );

  const [formOpen, setFormOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  const canCreateForOthers = canDeclareAbsenceForOthers(permissions);
  const timezone = session?.timezone ?? "UTC";

  const schedules = useScheduleProfiles();
  const scheduleList = schedules.data?.error
    ? []
    : (schedules.data?.data ?? []);
  const mySchedule = scheduleList.find(
    (item) => item.id === session?.org.scheduleProfileId,
  );
  const presenceDeadline = mySchedule?.presenceDeadline ?? "09:45";
  const workStart = mySchedule?.workStart ?? "08:00";
  const workEnd = mySchedule?.workEnd ?? "17:00";

  const listQuery = useAbsenceList(
    {
      userId: mode === "self" ? session?.userId : undefined,
      status: status || undefined,
      page,
      limit: pageSize,
      order: "DESC",
    },
    Boolean(session?.userId || mode === "team"),
  );

  function replaceParams(patch: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "requests");
    params.set("type", "absence");
    for (const [key, value] of Object.entries(patch)) {
      if (!value) params.delete(key);
      else params.set(key, value);
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  const items = listQuery.data?.error
    ? []
    : (listQuery.data?.data?.items ?? []);
  const meta = listQuery.data?.error ? null : listQuery.data?.data?.meta;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("absence.requests.loadError"))
      : listQuery.isError
        ? t("absence.requests.loadError")
        : null;

  const statusOptions: Option[] = [
    { value: "", label: t("absence.requests.statusAll") },
    { value: "DECLARED", label: t("status.DECLARED") },
    { value: "JUSTIFIED", label: t("status.JUSTIFIED") },
    { value: "UNJUSTIFIED", label: t("status.UNJUSTIFIED") },
    { value: "CANCELLED", label: t("status.CANCELLED") },
  ];

  const typeOptions: Option[] = [
    { value: "leave", label: t("leave.requests.typeLeave") },
    { value: "absence", label: t("leave.requests.typeAbsence") },
    { value: "remote", label: t("leave.requests.typeRemote") },
  ];

  const columns = useMemo<TableColumn<AbsenceDto>[]>(() => {
    const cols: TableColumn<AbsenceDto>[] = [];
    if (mode === "team") {
      cols.push({
        key: "userId",
        label: t("absence.requests.col.collaborator"),
        priority: "high",
        render: (_value, row) =>
          row.requesterName ? (
            <UserChip user={{ fullName: row.requesterName }} variant="name" />
          ) : (
            <span className="text-muted-foreground">
              {t("people.userChip.unavailable")}
            </span>
          ),
      });
    }
    cols.push(
      {
        key: "startDate",
        label: t("absence.requests.col.period"),
        priority: "high",
        render: (_value, row) =>
          formatAbsencePeriod(
            row.startDate,
            row.endDate,
            row.startTime,
            row.endTime,
          ),
      },
      {
        key: "status",
        label: t("absence.requests.col.status"),
        priority: "high",
        render: (_value, row) => (
          <DomainStatusBadge code={toAbsenceDomainStatus(row.status)} />
        ),
      },
      {
        key: "justificationDueAt",
        label: t("absence.requests.col.dueAt"),
        priority: "high",
        render: (_value, row) =>
          formatBusinessDateTime(row.justificationDueAt, timezone),
      },
    );
    if (mode === "team") {
      cols.push({
        key: "justificationState",
        label: t("absence.requests.col.justification"),
        priority: "high",
        render: (_value, row) =>
          row.justificationState === "RECEIVED"
            ? t("absence.requests.justificationReceived")
            : t("absence.requests.justificationAwaiting"),
      });
    }
    return cols;
  }, [mode, timezone]);

  const filterBar = (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex w-40 flex-col gap-1">
        <Label className="text-xs font-medium text-muted-foreground">
          {t("absence.requests.typeFilter")}
        </Label>
        <Combobox
          value="absence"
          options={typeOptions}
          className="h-8 w-full"
          onChange={(value) =>
            replaceParams({
              type: value || "absence",
              page: null,
              status: null,
            })
          }
        />
      </div>
      <div className="flex w-44 flex-col gap-1">
        <Label className="text-xs font-medium text-muted-foreground">
          {t("absence.requests.statusFilter")}
        </Label>
        <Combobox
          value={status}
          options={statusOptions}
          className="h-8 w-full"
          onChange={(value) =>
            replaceParams({ status: value || null, page: "1" })
          }
        />
      </div>
    </div>
  );

  return (
    <>
      {listError ? (
        <p className="mb-2 text-sm text-destructive" role="alert">
          {listError}
        </p>
      ) : null}
      <ResponsiveTable
        columns={columns}
        data={items}
        keyField="id"
        isLoading={listQuery.isPending}
        filterExtras={filterBar}
        onRowClick={(row) => setDetailId(row.id)}
        headerActions={
          mode === "self" || canCreateForOthers ? (
            <Button type="button" onClick={() => setFormOpen(true)}>
              {t("absence.requests.new")}
            </Button>
          ) : null
        }
        pagination={{
          totalItems: meta?.total ?? 0,
          currentPage: page,
          pageSize,
          onPageChange: (nextPage) =>
            replaceParams({ page: String(nextPage) }),
          onPageSizeChange: (size) =>
            replaceParams({ limit: String(size), page: "1" }),
        }}
      />

      <DrawerAbsenceForm
        key={formOpen ? "open" : "closed"}
        open={formOpen}
        onOpenChange={setFormOpen}
        presenceDeadline={presenceDeadline}
        workStart={workStart}
        workEnd={workEnd}
      />

      <DrawerAbsenceDetail
        open={Boolean(detailId)}
        onOpenChange={(open) => {
          if (!open) setDetailId(null);
        }}
        absenceId={detailId}
      />
    </>
  );
}
