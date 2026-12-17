"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowUpFromLine, Check, X } from "lucide-react";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { DrawerApproveRequestForm } from "@/components/features/time/requests/DrawerApproveRequestForm";
import { DrawerAbsenceDetail } from "@/components/features/time/requests/DrawerAbsenceDetail";
import { DrawerLeaveRequestDetail } from "@/components/features/time/requests/DrawerLeaveRequestDetail";
import { DrawerRemoteRequestDetail } from "@/components/features/time/requests/DrawerRemoteRequestDetail";
import { DrawerRequestForm } from "@/components/features/time/requests/DrawerRequestForm";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DatePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { useEffectivePermissions } from "@/hooks/useMyPermissions";
import { useLeaveRequestDecide, useLeaveRequestForward } from "@/hooks/useLeaveRequests";
import { useRemoteRequestDecide, useRemoteRequestForward } from "@/hooks/useRemoteRequests";
import { useRequestList } from "@/hooks/useRequests";
import { useScheduleProfiles } from "@/hooks/useScheduleProfiles";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { canDeclareAbsenceForOthers } from "@/lib/absence/absence-actions";
import { canProxyLeaveCreate } from "@/lib/leave/leave-actions";
import {
  canShowTeamRequestDecideActions,
  canShowTeamRequestForwardActions,
} from "@/lib/requests/request-row-actions";
import {
  compareBusinessDates,
  formatBusinessDateTime,
  formatPeriod,
} from "@/lib/time";
import { parseIsoDate } from "@/lib/utils";
import {
  useSessionRoleAssignments,
  useSessionRoles,
  useSessionUser,
} from "@/store/sessionUserStore";
import type { LeaveRequestDto } from "@/types/dto/leave/leave-requests.dto";
import {
  REQUEST_STATUSES,
  REQUEST_TYPES,
  type RequestDto,
  type RequestListMode,
  type RequestStatusDto,
  type RequestTypeDto,
} from "@/types/dto/requests/requests.dto";

const DEFAULT_PAGE_SIZE = 20;
const DATE_FILTER_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

type DecisableRequestType = "LEAVE" | "REMOTE";

function parseType(value: string | null): RequestTypeDto | undefined {
  const normalized = value?.toUpperCase();
  return REQUEST_TYPES.includes(normalized as RequestTypeDto)
    ? (normalized as RequestTypeDto)
    : undefined;
}

function parseStatus(value: string | null): RequestStatusDto | undefined {
  const normalized = value?.toUpperCase();
  return REQUEST_STATUSES.includes(normalized as RequestStatusDto)
    ? (normalized as RequestStatusDto)
    : undefined;
}

function parseDateFilter(value: string | null): string | undefined {
  return value && DATE_FILTER_PATTERN.test(value) ? value : undefined;
}

function parsePositiveInteger(
  value: string | null,
  fallback: number,
  maximum = Number.MAX_SAFE_INTEGER,
): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0
    ? Math.min(parsed, maximum)
    : fallback;
}

function requestTypeLabel(type: RequestTypeDto): string {
  if (type === "LEAVE") return t("leave.requests.typeLeave");
  if (type === "ABSENCE") return t("leave.requests.typeAbsence");
  return t("leave.requests.typeRemote");
}

export function LeaveRequestsPanel({ mode }: { mode: RequestListMode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const roles = useSessionRoles();
  const assignments = useSessionRoleAssignments();

  const type = parseType(searchParams.get("type"));
  const status = parseStatus(searchParams.get("status"));
  const from = parseDateFilter(searchParams.get("from"));
  const to = parseDateFilter(searchParams.get("to"));
  const page = parsePositiveInteger(searchParams.get("page"), 1);
  const pageSize = parsePositiveInteger(
    searchParams.get("limit"),
    DEFAULT_PAGE_SIZE,
    100,
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<LeaveRequestDto | null>(null);
  const [detail, setDetail] = useState<RequestDto | null>(null);
  const [approveTarget, setApproveTarget] = useState<{
    id: string;
    type: DecisableRequestType;
    startDate: string;
    endDate: string;
  } | null>(null);
  const [rejectConfirm, setRejectConfirm] = useState<{
    id: string;
    type: DecisableRequestType;
  } | null>(null);
  const [forwardConfirm, setForwardConfirm] = useState<{
    id: string;
    type: DecisableRequestType;
  } | null>(null);

  const permissions = useEffectivePermissions();
  const canProxyLeave = canProxyLeaveCreate(assignments, roles);
  const canDeclareAbsenceProxy = canDeclareAbsenceForOthers(permissions);
  const currentUserId = session?.userId ?? "";
  const timezone = session?.timezone ?? "UTC";

  const schedules = useScheduleProfiles();
  const scheduleList = schedules.data?.error
    ? []
    : (schedules.data?.data ?? []);
  const mySchedule = scheduleList.find(
    (item) => item.id === session?.org.scheduleProfileId,
  );
  const presenceDeadline = mySchedule?.presenceDeadline ?? "09:45";

  const listQuery = useRequestList(
    mode,
    {
      page,
      limit: pageSize,
      order: "DESC",
      type,
      status,
      from,
      to,
    },
    Boolean(session?.userId),
  );

  const leaveDecide = useLeaveRequestDecide(
    rejectConfirm?.type === "LEAVE" ? rejectConfirm.id : "",
  );
  const remoteDecide = useRemoteRequestDecide(
    rejectConfirm?.type === "REMOTE" ? rejectConfirm.id : "",
  );
  const leaveForward = useLeaveRequestForward();
  const remoteForward = useRemoteRequestForward();

  function replaceParams(patch: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "requests");
    for (const [key, value] of Object.entries(patch)) {
      if (!value) params.delete(key);
      else params.set(key, value);
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function openCreateForm() {
    setEditing(null);
    setFormOpen(true);
  }

  const items = listQuery.data?.error
    ? []
    : (listQuery.data?.data?.items ?? []);
  const meta = listQuery.data?.error ? null : listQuery.data?.data?.meta;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("leave.requests.loadError"))
      : listQuery.isError
        ? t("leave.requests.loadError")
        : null;

  const typeOptions: Option[] = [
    { value: "", label: t("leave.requests.typeAll") },
    ...REQUEST_TYPES.map((value) => ({
      value,
      label: requestTypeLabel(value),
    })),
  ];

  const statusOptions: Option[] = [
    { value: "", label: t("leave.requests.statusAll") },
    ...REQUEST_STATUSES.map((value) => ({
      value,
      label: t(`status.${value}`),
    })),
  ];

  const columns = useMemo<TableColumn<RequestDto>[]>(() => {
    const cols: TableColumn<RequestDto>[] = [];
    if (mode === "team") {
      cols.push({
        key: "userId",
        label: t("leave.requests.col.collaborator"),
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
        key: "type",
        label: t("leave.requests.col.type"),
        priority: "high",
        render: (_value, row) => requestTypeLabel(row.type),
      },
      {
        key: "startDate",
        label: t("leave.requests.col.period"),
        priority: "high",
        render: (_value, row) => formatPeriod(row.startDate, row.endDate),
      },
      {
        key: "status",
        label: t("leave.requests.col.status"),
        priority: "high",
        render: (_value, row) => <DomainStatusBadge code={row.status} />,
      },
      {
        key: "hasJustificationAttached",
        label: t("absence.requests.col.justification"),
        priority: "medium",
        render: (_value, row) => {
          if (row.type !== "ABSENCE") return null;
          return row.hasJustificationAttached
            ? t("absence.requests.justificationReceived")
            : t("absence.requests.justificationAwaiting");
        },
      },
      {
        key: "createdAt",
        label: t("leave.requests.col.submittedAt"),
        priority: "medium",
        render: (_value, row) =>
          formatBusinessDateTime(row.createdAt, timezone),
      },
      {
        key: "decidedAt",
        label: t("leave.requests.col.decided"),
        priority: "medium",
        render: (_value, row) => {
          if (!row.decidedAt) return t("leave.requests.undecided");
          const when = formatBusinessDateTime(row.decidedAt, timezone);
          if (!row.decidedByUserId) return when;
          return (
            <span className="inline-flex flex-wrap items-center gap-1">
              {row.decidedByName ? (
                <UserChip user={{ fullName: row.decidedByName }} variant="name" />
              ) : (
                <span className="text-muted-foreground">
                  {t("people.userChip.unavailable")}
                </span>
              )}
              <span className="text-muted-foreground">· {when}</span>
            </span>
          );
        },
      },
    );
    if (mode === "team") {
      cols.push({
        key: "actions",
        label: t("leave.requests.col.actions"),
        priority: "high",
        render: (_value, row) => {
          if (row.type === "ABSENCE") return null;
          const canDecide = canShowTeamRequestDecideActions(row);
          const canForward = canShowTeamRequestForwardActions(row);
          if (!canDecide && !canForward) return null;
          return (
            <div
              className="flex justify-end gap-1"
              onClick={(event) => event.stopPropagation()}
            >
              {canForward ? (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="text-muted-foreground"
                  aria-label={t("leave.requests.forward")}
                  onClick={() =>
                    setForwardConfirm({
                      id: row.id,
                      type: row.type as DecisableRequestType,
                    })
                  }
                >
                  <ArrowUpFromLine size={16} aria-hidden />
                </Button>
              ) : null}
              {canDecide ? (
                <>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="text-muted-foreground"
                    aria-label={t("leave.requests.approve")}
                    onClick={() =>
                      setApproveTarget({
                        id: row.id,
                        type: row.type as DecisableRequestType,
                        startDate: row.startDate,
                        endDate: row.endDate,
                      })
                    }
                  >
                    <Check size={16} aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="text-destructive"
                    aria-label={t("leave.requests.reject")}
                    onClick={() =>
                      setRejectConfirm({
                        id: row.id,
                        type: row.type as DecisableRequestType,
                      })
                    }
                  >
                    <X size={16} aria-hidden />
                  </Button>
                </>
              ) : null}
            </div>
          );
        },
      });
    }
    return cols;
  }, [mode, timezone]);

  async function runReject() {
    if (!rejectConfirm) return;
    const toastId = toast.loading(t("leave.decision.rejecting"));
    const mutation =
      rejectConfirm.type === "LEAVE" ? leaveDecide : remoteDecide;
    const res = await mutation.mutateAsync({ decision: "REJECTED" });
    if (res.error) {
      applyApiMutationError({
        res,
        fallbackMessage: t("leave.decision.rejecting"),
        toastId,
      });
      return;
    }
    toast.success(t("leave.decision.rejected"), { id: toastId });
    setRejectConfirm(null);
  }

  async function runForward() {
    if (!forwardConfirm) return;
    const toastId = toast.loading(t("leave.requests.forwarding"));
    const mutation =
      forwardConfirm.type === "LEAVE" ? leaveForward : remoteForward;
    const res = await mutation.mutateAsync(forwardConfirm.id);
    if (res.error) {
      applyApiMutationError({
        res,
        fallbackMessage: t("leave.requests.forwarding"),
        toastId,
      });
      return;
    }
    toast.success(t("leave.requests.forwarded"), { id: toastId });
    setForwardConfirm(null);
  }

  const filterBar = (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex w-44 flex-col gap-1">
        <Label className="text-xs font-medium text-muted-foreground">
          {t("leave.requests.typeFilter")}
        </Label>
        <Combobox
          value={type ?? ""}
          options={typeOptions}
          className="h-8 w-full"
          onChange={(value) =>
            replaceParams({ type: value || null, page: "1" })
          }
        />
      </div>
      <div className="flex w-44 flex-col gap-1">
        <Label className="text-xs font-medium text-muted-foreground">
          {t("leave.requests.statusFilter")}
        </Label>
        <Combobox
          value={status ?? ""}
          options={statusOptions}
          className="h-8 w-full"
          onChange={(value) =>
            replaceParams({ status: value || null, page: "1" })
          }
        />
      </div>
      <div className="flex w-44 flex-col gap-1">
        <Label
          htmlFor={`${mode}-request-from`}
          className="text-xs font-medium text-muted-foreground"
        >
          {t("leave.requests.from")}
        </Label>
        <DatePicker
          id={`${mode}-request-from`}
          value={from ?? ""}
          maxDate={parseIsoDate(to)}
          className="h-8"
          onChange={(value) => {
            const patch: Record<string, string | null> = {
              from: value || null,
              page: "1",
            };
            if (value && to && compareBusinessDates(to, value) < 0) {
              patch.to = null;
            }
            replaceParams(patch);
          }}
        />
      </div>
      <div className="flex w-44 flex-col gap-1">
        <Label
          htmlFor={`${mode}-request-to`}
          className="text-xs font-medium text-muted-foreground"
        >
          {t("leave.requests.to")}
        </Label>
        <DatePicker
          id={`${mode}-request-to`}
          value={to ?? ""}
          minDate={parseIsoDate(from)}
          className="h-8"
          onChange={(value) =>
            replaceParams({ to: value || null, page: "1" })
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
        showSearch={false}
        filterExtras={filterBar}
        onRowClick={setDetail}
        headerActions={
          mode === "self" || canDeclareAbsenceProxy ? (
            <Button type="button" onClick={openCreateForm}>
              {mode === "team" || type === "ABSENCE"
                ? t("absence.requests.new")
                : t("leave.requests.new")}
            </Button>
          ) : null
        }
        pagination={{
          totalItems: meta?.total ?? 0,
          currentPage: page,
          pageSize,
          order: "DESC",
          onPageChange: (nextPage) =>
            replaceParams({ page: String(nextPage) }),
          onPageSizeChange: (size) =>
            replaceParams({ limit: String(size), page: "1" }),
        }}
      />

      {mode === "self" || canDeclareAbsenceProxy ? (
        <DrawerRequestForm
          key={
            editing?.id ?? (formOpen ? `create-${type ?? "LEAVE"}` : "closed")
          }
          open={formOpen}
          onOpenChange={(open) => {
            if (!open) {
              setFormOpen(false);
              setEditing(null);
            }
          }}
          presenceDeadline={presenceDeadline}
          defaultType={
            mode === "team" ? "ABSENCE" : (type ?? "LEAVE")
          }
          editing={editing}
        />
      ) : null}

      <DrawerApproveRequestForm
        open={Boolean(approveTarget)}
        target={approveTarget}
        onOpenChange={(open) => {
          if (!open) setApproveTarget(null);
        }}
        onSuccess={() => {
          setDetail(null);
          setApproveTarget(null);
        }}
      />

      <DrawerLeaveRequestDetail
        open={detail?.type === "LEAVE"}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
        requestId={detail?.type === "LEAVE" ? detail.id : null}
        canProxy={canProxyLeave}
        canDecideRole={
          detail ? canShowTeamRequestDecideActions(detail) : false
        }
        allowRequesterEdit={mode === "self"}
        onEdit={
          mode === "self"
            ? (id) => {
                const row = items.find((item) => item.id === id);
                setDetail(null);
                setEditing(row?.type === "LEAVE" ? row : null);
                setFormOpen(true);
              }
            : undefined
        }
        onApprove={(row) => {
          setDetail(null);
          setApproveTarget({
            id: row.id,
            type: row.type,
            startDate: row.startDate,
            endDate: row.endDate,
          });
        }}
      />

      <DrawerAbsenceDetail
        open={detail?.type === "ABSENCE"}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
        absenceId={detail?.type === "ABSENCE" ? detail.id : null}
      />

      <DrawerRemoteRequestDetail
        open={detail?.type === "REMOTE"}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
        requestId={detail?.type === "REMOTE" ? detail.id : null}
        canDecideRole={
          detail ? canShowTeamRequestDecideActions(detail) : false
        }
        onApprove={(row) => {
          setDetail(null);
          setApproveTarget({
            id: row.id,
            type: "REMOTE",
            startDate: row.startDate,
            endDate: row.endDate,
          });
        }}
      />

      <ConfirmDialog
        open={Boolean(rejectConfirm)}
        onOpenChange={(open) => {
          if (!open) setRejectConfirm(null);
        }}
        title={t("leave.decision.rejectTitle")}
        description={t("leave.decision.rejectDescription")}
        confirmLabel={t("leave.requests.reject")}
        confirmVariant="destructive"
        pending={
          rejectConfirm?.type === "REMOTE"
            ? remoteDecide.isPending
            : leaveDecide.isPending
        }
        onConfirm={() => void runReject()}
      />
      <ConfirmDialog
        open={Boolean(forwardConfirm)}
        onOpenChange={(open) => {
          if (!open) setForwardConfirm(null);
        }}
        title={t("leave.requests.forwardTitle")}
        description={t("leave.requests.forwardDescription")}
        confirmLabel={t("leave.requests.forward")}
        pending={leaveForward.isPending || remoteForward.isPending}
        onConfirm={() => void runForward()}
      />
    </>
  );
}
