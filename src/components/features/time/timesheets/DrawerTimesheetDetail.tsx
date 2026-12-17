"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  useTimesheet,
  useTimesheetReject,
  useTimesheetSubmit,
  useTimesheetValidate,
} from "@/hooks/useTimesheets";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { toTimesheetDomainStatus } from "@/lib/timesheets/status";
import {
  canEditOwnTimesheetEntry,
  canRejectTimesheetEntry,
  canSubmitOwnTimesheetEntry,
  canValidateTimesheetEntry,
  isStaffingProject,
  timesheetValidateLabel,
} from "@/lib/timesheets/timesheet-row-actions";
import { timesheetTaskStatusLabel } from "@/lib/timesheets/timesheet-task-status-label";
import { formatBusinessDate, formatBusinessDateTime } from "@/lib/time";
import { useSessionUser } from "@/store/sessionUserStore";

type RejectForm = { reason: string };

export function DrawerTimesheetDetail({
  open,
  onOpenChange,
  entryId,
  projectName,
  onEdit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entryId: string | null;
  projectName?: string;
  onEdit?: (entryId: string) => void;
}) {
  const session = useSessionUser();
  const detail = useTimesheet(entryId, open && Boolean(entryId));
  const entry = detail.data?.error ? null : detail.data?.data;
  const project =
    entry?.projectType && entry.projectPmUserId
      ? { type: entry.projectType, pmUserId: entry.projectPmUserId }
      : undefined;

  const submitMutation = useTimesheetSubmit();
  const validateMutation = useTimesheetValidate();
  const rejectMutation = useTimesheetReject();
  const [rejectOpen, setRejectOpen] = useState(false);

  const userId = session?.userId ?? "";
  const timezone = session?.timezone ?? "UTC";
  const canEdit = entry ? canEditOwnTimesheetEntry(entry, userId) : false;
  const canSubmit = entry ? canSubmitOwnTimesheetEntry(entry, userId) : false;
  const canValidate = entry ? canValidateTimesheetEntry(entry, userId, project) : false;
  const canReject = entry ? canRejectTimesheetEntry(entry, userId, project) : false;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RejectForm>();

  async function runSubmit() {
    if (!entry) return;
    const toastId = toast.loading(t("timesheets.submitLine"));
    const res = await submitMutation.mutateAsync(entry.id);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.timesheets.save"),
      });
      return;
    }
    toast.success(t("timesheets.submitted"), { id: toastId });
  }

  async function runValidate() {
    if (!entry) return;
    const toastId = toast.loading(t("timesheets.validateLine"));
    const res = await validateMutation.mutateAsync(entry.id);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.timesheets.save"),
      });
      return;
    }
    toast.success(t("timesheets.validated"), { id: toastId });
    onOpenChange(false);
  }

  async function runReject(values: RejectForm) {
    if (!entry) return;
    const toastId = toast.loading(t("timesheets.reject"));
    const res = await rejectMutation.mutateAsync({
      id: entry.id,
      body: { reason: values.reason.trim() },
    });
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.timesheets.save"),
      });
      return;
    }
    toast.success(t("timesheets.rejected"), { id: toastId });
    setRejectOpen(false);
    reset();
    onOpenChange(false);
  }

  const pending =
    submitMutation.isPending || validateMutation.isPending || rejectMutation.isPending;

  const tasks = entry?.tasks ?? [];

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
        <DrawerHeader className="border-b border-border px-4">
          <DrawerTitle>{t("timesheets.detail.title")}</DrawerTitle>
        </DrawerHeader>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {detail.isPending ? (
            <Skeleton className="h-24 w-full" />
          ) : !entry ? (
            <p className="text-sm text-destructive" role="alert">
              {t("timesheets.self.loadError")}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <DomainStatusBadge code={toTimesheetDomainStatus(entry.status)} />
                {entry.userId !== userId ? (
                  entry.userFullName ? (
                    <UserChip user={{ fullName: entry.userFullName }} />
                  ) : (
                    <span className="text-muted-foreground">
                      {t("people.userChip.unavailable")}
                    </span>
                  )
                ) : null}
              </div>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">{t("timesheets.col.date")}</dt>
                  <dd>{formatBusinessDate(entry.workDate)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{t("timesheets.col.project")}</dt>
                  <dd>{projectName ?? entry.projectName ?? entry.projectId}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{t("timesheets.col.totalHours")}</dt>
                  <dd>{entry.totalHours} h</dd>
                </div>
                {entry.rejectionReason ? (
                  <div>
                    <dt className="text-muted-foreground">{t("timesheets.detail.rejection")}</dt>
                    <dd>{entry.rejectionReason}</dd>
                  </div>
                ) : null}
                {entry.validatedAt ? (
                  <div>
                    <dt className="text-muted-foreground">{t("timesheets.detail.validatedAt")}</dt>
                    <dd>{formatBusinessDateTime(entry.validatedAt, timezone)}</dd>
                  </div>
                ) : null}
                {isStaffingProject(project) ? (
                  <div>
                    <dt className="text-muted-foreground">{t("timesheets.col.clientValidated")}</dt>
                    <dd>
                      {entry.clientValidatedAt
                        ? formatBusinessDateTime(entry.clientValidatedAt, timezone)
                        : t("timesheets.clientNo")}
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className="space-y-2 border-t border-border pt-3">
                <p className="text-sm font-medium text-foreground">
                  {t("timesheets.detail.tasksTitle")}
                </p>
                {tasks.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t("timesheets.tasksEmpty")}</p>
                ) : (
                  <ul className="space-y-2">
                    {tasks.map((line) => (
                      <li
                        key={line.id}
                        className="rounded-lg border border-border px-3 py-2 text-sm"
                      >
                        <p className="font-medium text-foreground">
                          {line.taskTitle?.trim() || t("timesheets.taskUnset")}
                        </p>
                        <p className="text-muted-foreground">
                          {line.hours} h · {timesheetTaskStatusLabel(line.status)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {rejectOpen ? (
                <form
                  className="space-y-2 border-t border-border pt-3"
                  onSubmit={handleSubmit(runReject)}
                >
                  <Label htmlFor="ts-reject-reason">
                    <span className="text-destructive" aria-hidden>*</span>{" "}
                    {t("timesheets.rejectHint")}
                  </Label>
                  <Input
                    id="ts-reject-reason"
                    className="min-h-20 py-2"
                    {...register("reason", {
                      required: t("timesheets.reasonRequired"),
                      maxLength: 2000,
                    })}
                  />
                  {errors.reason ? (
                    <p className="text-xs text-destructive">{errors.reason.message}</p>
                  ) : null}
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={() => setRejectOpen(false)}>
                      {t("leave.requests.cancel")}
                    </Button>
                    <Button type="submit" variant="destructive" disabled={rejectMutation.isPending}>
                      {t("timesheets.reject")}
                    </Button>
                  </div>
                </form>
              ) : null}
            </>
          )}
        </div>
        {entry && !rejectOpen ? (
          <DrawerFooter className="flex-row flex-wrap justify-end gap-2 border-t border-border">
            {canEdit && onEdit ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  onEdit?.(entry.id);
                  onOpenChange(false);
                }}
              >
                {t("timesheets.edit")}
              </Button>
            ) : null}
            {canSubmit ? (
              <Button type="button" onClick={runSubmit} disabled={pending}>
                {t("timesheets.submitLine")}
              </Button>
            ) : null}
            {canValidate ? (
              <Button type="button" onClick={runValidate} disabled={pending}>
                {timesheetValidateLabel(project)}
              </Button>
            ) : null}
            {canReject ? (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setRejectOpen(true)}
                disabled={pending}
              >
                {t("timesheets.reject")}
              </Button>
            ) : null}
          </DrawerFooter>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}