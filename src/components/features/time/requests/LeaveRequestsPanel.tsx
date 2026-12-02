"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Check, Pencil, X } from "lucide-react";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { DrawerLeaveRequestDetail } from "@/components/features/time/requests/DrawerLeaveRequestDetail";
import { DrawerLeaveRequestForm } from "@/components/features/time/requests/DrawerLeaveRequestForm";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import {
  useLeaveRequestDecide,
  useLeaveRequestList,
} from "@/hooks/useLeaveRequests";
import { useScheduleProfiles } from "@/hooks/useScheduleProfiles";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  canDecideLeaveRequest,
  canDecideLeaveRequests,
  canProxyLeaveCreate,
  canUpdateLeaveRequest,
} from "@/lib/leave/leave-actions";
import { toLeaveDomainStatus } from "@/lib/leave/status";
import { formatBusinessDateTime, formatPeriod } from "@/lib/time";
import {
  useSessionRoleAssignments,
  useSessionRoles,
  useSessionUser,
} from "@/store/sessionUserStore";
import type { LeaveRequestDto } from "@/types/dto/leave/leave-requests.dto";

const DEFAULT_NOTICE_DAYS = 14;

type RequestType = "leave" | "absence" | "remote";
type Mode = "self" | "team";

function parseType(value: string | null): RequestType {
  if (value === "absence" || value === "remote") return value;
  return "leave";
}

export function LeaveRequestsPanel({ mode }: { mode: Mode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const roles = useSessionRoles();
  const assignments = useSessionRoleAssignments();

  const type = parseType(searchParams.get("type"));
  const status = searchParams.get("status") ?? "";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<LeaveRequestDto | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{
    id: string;
    kind: "approve" | "reject";
  } | null>(null);

  const canCreateForOthers = canProxyLeaveCreate(assignments, roles);
  const canDecideRole = canDecideLeaveRequests(assignments, roles);
  const currentUserId = session?.userId ?? "";

  const schedules = useScheduleProfiles();
  const scheduleList = schedules.data?.error
    ? []
    : (schedules.data?.data ?? []);
  const mySchedule = scheduleList.find(
    (item) => item.id === session?.org.scheduleProfileId,
  );
  const noticeDays = mySchedule?.leaveMinNoticeDays ?? DEFAULT_NOTICE_DAYS;

  const listQuery = useLeaveRequestList(
    {
      userId: mode === "self" ? session?.userId : undefined,
      status: status || undefined,
      from: from || undefined,
      to: to || undefined,
    },
    type === "leave" && Boolean(session?.userId || mode === "team"),
  );

  const decide = useLeaveRequestDecide(confirm?.id ?? "");

  function replaceParams(patch: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "requests");
    for (const [key, value] of Object.entries(patch)) {
      if (!value) params.delete(key);
      else params.set(key, value);
    }
    if (!params.get("type")) params.set("type", "leave");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  const items = listQuery.data?.error
    ? []
    : (listQuery.data?.data?.items ?? []);
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("leave.requests.loadError"))
      : listQuery.isError
        ? t("leave.requests.loadError")
        : null;

  const statusOptions: Option[] = [
    { value: "", label: t("leave.requests.statusAll") },
    { value: "PENDING", label: t("status.PENDING") },
    { value: "APPROVED", label: t("status.APPROVED") },
    { value: "REJECTED", label: t("status.REJECTED") },
    { value: "CANCELLED", label: t("status.CANCELLED") },
  ];

  const typeOptions: Option[] = [
    { value: "leave", label: t("leave.requests.typeLeave") },
    { value: "absence", label: t("leave.requests.typeAbsence") },
    { value: "remote", label: t("leave.requests.typeRemote") },
  ];

  const timezone = session?.timezone ?? "UTC";

  const columns = useMemo<TableColumn<LeaveRequestDto>[]>(() => {
    const cols: TableColumn<LeaveRequestDto>[] = [];
    if (mode === "team") {
      cols.push({
        key: "userId",
        label: t("leave.requests.col.collaborator"),
        priority: "high",
        render: (_value, row) => (
          <UserChip userId={row.userId} variant="name" />
        ),
      });
    }
    cols.push(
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
        render: (_value, row) => (
          <DomainStatusBadge code={toLeaveDomainStatus(row.status)} />
        ),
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
              <UserChip userId={row.decidedByUserId} variant="name" />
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
          const canUpdate = canUpdateLeaveRequest(
            row,
            currentUserId,
            canCreateForOthers,
          );
          const canDecide = canDecideLeaveRequest(
            row,
            currentUserId,
            canDecideRole,
          );
          if (!canDecide && !canUpdate) return null;
          return (
            <div
              className="flex justify-end gap-1"
              onClick={(event) => event.stopPropagation()}
            >
              {canUpdate ? (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="text-muted-foreground"
                  aria-label={t("leave.requests.edit")}
                  onClick={() => {
                    setEditing(row);
                    setFormOpen(true);
                  }}
                >
                  <Pencil size={16} aria-hidden />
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
                      setConfirm({ id: row.id, kind: "approve" })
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
                    onClick={() => setConfirm({ id: row.id, kind: "reject" })}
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
  }, [
    canCreateForOthers,
    canDecideRole,
    currentUserId,
    mode,
    timezone,
  ]);

  async function runConfirm() {
    if (!confirm) return;
    const toastId = toast.loading(
      confirm.kind === "approve"
        ? t("leave.decision.approving")
        : t("leave.decision.rejecting"),
    );
    const res = await decide.mutateAsync({
      decision: confirm.kind === "approve" ? "APPROVED" : "REJECTED",
    });
    if (res.error) {
      applyApiMutationError({
        res,
        fallbackMessage:
          confirm.kind === "approve"
            ? t("leave.decision.approving")
            : t("leave.decision.rejecting"),
        toastId,
      });
      return;
    }
    toast.success(
      confirm.kind === "approve"
        ? t("leave.decision.approved")
        : t("leave.decision.rejected"),
      { id: toastId },
    );
    setConfirm(null);
  }

  const filterBar = (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex w-40 flex-col gap-1">
        <Label className="text-xs font-medium text-muted-foreground">
          {t("leave.requests.typeFilter")}
        </Label>
        <Combobox
          value={type}
          options={typeOptions}
          className="h-8 w-full"
          onChange={(value) =>
            replaceParams({ type: value || "leave", page: null })
          }
        />
      </div>
      {type === "leave" ? (
        <>
          <div className="flex w-44 flex-col gap-1">
            <Label className="text-xs font-medium text-muted-foreground">
              {t("leave.requests.statusFilter")}
            </Label>
            <Combobox
              value={status}
              options={statusOptions}
              className="h-8 w-full"
              onChange={(value) =>
                replaceParams({ status: value || null })
              }
            />
          </div>
          <div className="flex w-40 flex-col gap-1">
            <Label
              htmlFor="leave-from"
              className="text-xs font-medium text-muted-foreground"
            >
              {t("leave.requests.from")}
            </Label>
            <Input
              id="leave-from"
              type="date"
              className="h-8"
              value={from}
              onChange={(event) =>
                replaceParams({ from: event.target.value || null })
              }
            />
          </div>
          <div className="flex w-40 flex-col gap-1">
            <Label
              htmlFor="leave-to"
              className="text-xs font-medium text-muted-foreground"
            >
              {t("leave.requests.to")}
            </Label>
            <Input
              id="leave-to"
              type="date"
              className="h-8"
              value={to}
              onChange={(event) =>
                replaceParams({ to: event.target.value || null })
              }
            />
          </div>
        </>
      ) : null}
    </div>
  );

  if (type === "absence") {
    return (
      <div className="space-y-3">
        {filterBar}
        <p className="text-sm text-muted-foreground" role="status">
          {t("leave.requests.comingSoonAbsence")}
        </p>
      </div>
    );
  }

  if (type === "remote") {
    return (
      <div className="space-y-3">
        {filterBar}
        <p className="text-sm text-muted-foreground" role="status">
          {t("leave.requests.comingSoonRemote")}
        </p>
      </div>
    );
  }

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
            <Button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              {t("leave.requests.new")}
            </Button>
          ) : null
        }
      />

      <DrawerLeaveRequestForm
        key={editing?.id ?? "create"}
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        noticeDays={noticeDays}
        canCreateForOthers={canCreateForOthers}
        editing={editing}
        currentUserId={currentUserId}
      />

      <DrawerLeaveRequestDetail
        open={Boolean(detailId)}
        onOpenChange={(open) => {
          if (!open) setDetailId(null);
        }}
        requestId={detailId}
        canProxy={canCreateForOthers}
        canDecideRole={canDecideRole}
        onEdit={(id) => {
          const row = items.find((item) => item.id === id) ?? null;
          setDetailId(null);
          setEditing(row);
          setFormOpen(true);
        }}
      />

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => {
          if (!open) setConfirm(null);
        }}
        title={
          confirm?.kind === "reject"
            ? t("leave.decision.rejectTitle")
            : t("leave.decision.approveTitle")
        }
        description={
          confirm?.kind === "reject"
            ? t("leave.decision.rejectDescription")
            : t("leave.decision.approveDescription")
        }
        confirmLabel={
          confirm?.kind === "reject"
            ? t("leave.requests.reject")
            : t("leave.requests.approve")
        }
        confirmVariant={
          confirm?.kind === "reject" ? "destructive" : "default"
        }
        pending={decide.isPending}
        onConfirm={() => void runConfirm()}
      />
    </>
  );
}
