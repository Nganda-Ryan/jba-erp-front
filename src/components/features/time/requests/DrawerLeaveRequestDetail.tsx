"use client";

import { useState } from "react";
import { toast } from "sonner";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useLeaveRequest,
  useLeaveRequestCancel,
  useLeaveRequestDecide,
} from "@/hooks/useLeaveRequests";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  canCancelLeaveRequest,
  canDecideLeaveRequest,
  canUpdateLeaveRequest,
} from "@/lib/leave/leave-actions";
import { toLeaveDomainStatus } from "@/lib/leave/status";
import {
  formatBusinessDate,
  formatBusinessDateTime,
  formatPeriod,
} from "@/lib/time";
import { useSessionUser } from "@/store/sessionUserStore";

type ConfirmKind = "reject" | "cancel" | null;

export function DrawerLeaveRequestDetail({
  open,
  onOpenChange,
  requestId,
  canProxy,
  canDecideRole,
  allowRequesterEdit = true,
  onEdit,
  onApprove,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: string | null;
  canProxy: boolean;
  canDecideRole: boolean;
  allowRequesterEdit?: boolean;
  onEdit?: (id: string) => void;
  onApprove?: (request: {
    id: string;
    type: "LEAVE";
    startDate: string;
    endDate: string;
  }) => void;
}) {
  const session = useSessionUser();
  const detail = useLeaveRequest(requestId, open && Boolean(requestId));
  const request = detail.data?.error ? null : detail.data?.data;
  const decide = useLeaveRequestDecide(requestId ?? "");
  const cancel = useLeaveRequestCancel();
  const [confirm, setConfirm] = useState<ConfirmKind>(null);

  const timezone = session?.timezone ?? "UTC";
  const currentUserId = session?.userId ?? "";
  const canDecide = request
    ? canDecideLeaveRequest(request, currentUserId, canDecideRole)
    : false;
  const canCancel = request
    ? canCancelLeaveRequest(request, currentUserId, canProxy)
    : false;
  const canUpdate =
    allowRequesterEdit && request
      ? canUpdateLeaveRequest(request, currentUserId, canProxy)
      : false;

  async function runReject() {
    if (!requestId) return;
    const toastId = toast.loading(t("leave.decision.rejecting"));
    const res = await decide.mutateAsync({ decision: "REJECTED" });
    if (res.error) {
      applyApiMutationError({
        res,
        fallbackMessage: t("leave.decision.rejecting"),
        toastId,
      });
      return;
    }
    toast.success(t("leave.decision.rejected"), { id: toastId });
    setConfirm(null);
  }

  async function runCancel() {
    if (!requestId) return;
    const toastId = toast.loading(t("leave.decision.cancelling"));
    const res = await cancel.mutateAsync(requestId);
    if (res.error) {
      applyApiMutationError({
        res,
        fallbackMessage: t("leave.decision.cancelling"),
        toastId,
      });
      return;
    }
    toast.success(t("leave.decision.cancelled"), { id: toastId });
    setConfirm(null);
    onOpenChange(false);
  }

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
          <DrawerHeader className="border-b border-border px-4">
            <DrawerTitle>{t("leave.detail.title")}</DrawerTitle>
          </DrawerHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {detail.isPending ? (
              <Skeleton className="h-40 w-full" />
            ) : !request ? (
              <p className="text-sm text-destructive" role="alert">
                {detail.data?.error
                  ? getApiErrorMessage(detail.data, t("leave.detail.missing"))
                  : t("leave.detail.missing")}
              </p>
            ) : (
              <>
                <div className="space-y-2 text-sm">
                  <p className="font-medium">
                    {formatPeriod(request.startDate, request.endDate)}
                  </p>
                  <DomainStatusBadge code={toLeaveDomainStatus(request.status)} />
                  <p className="text-muted-foreground">
                    {request.requesterName ? (
                    <UserChip
                      user={{ fullName: request.requesterName }}
                      variant="name"
                    />
                  ) : (
                    <span className="text-muted-foreground">
                      {t("people.userChip.unavailable")}
                    </span>
                  )}
                  </p>
                </div>

                <section className="space-y-2">
                  <h3 className="text-sm font-semibold">
                    {t("leave.detail.timeline")}
                  </h3>
                  <ol className="space-y-3 border-l border-border pl-4 text-sm">
                    <li>
                      <p className="font-medium">{t("leave.detail.submitted")}</p>
                      <p className="text-muted-foreground">
                        {formatBusinessDateTime(request.createdAt, timezone)}
                      </p>
                    </li>
                    {request.decidedAt && request.status !== "CANCELLED" ? (
                      <li>
                        <p className="font-medium">
                          {request.status === "REJECTED"
                            ? t("leave.detail.rejected")
                            : t("leave.detail.approved")}
                        </p>
                        <p className="inline-flex flex-wrap items-center gap-1 text-muted-foreground">
                          <span>
                            {formatBusinessDateTime(request.decidedAt, timezone)}
                          </span>
                          {request.decidedByUserId ? (
                            <>
                              <span>{t("leave.detail.byPrefix")}</span>
                              <UserChip
                                user={
                                  request.decidedByName
                                    ? { fullName: request.decidedByName }
                                    : null
                                }
                                variant="name"
                              />
                            </>
                          ) : null}
                        </p>
                      </li>
                    ) : null}
                    {request.status === "CANCELLED" ? (
                      <li>
                        <p className="font-medium">
                          {t("leave.detail.cancelled")}
                        </p>
                        <p className="text-muted-foreground">
                          {formatBusinessDateTime(
                            request.updatedAt,
                            timezone,
                          )}
                        </p>
                      </li>
                    ) : null}
                    <li>
                      <p className="text-muted-foreground">
                        {formatBusinessDate(request.startDate)} →{" "}
                        {formatBusinessDate(request.endDate)}
                      </p>
                    </li>
                  </ol>
                </section>
              </>
            )}
          </div>

          <DrawerFooter className="flex-row flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Fermer
            </Button>
            {request && canUpdate && onEdit ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => onEdit(request.id)}
              >
                {t("leave.requests.edit")}
              </Button>
            ) : null}
            {request && canCancel ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirm("cancel")}
              >
                {t("leave.requests.cancel")}
              </Button>
            ) : null}
            {request && canDecide ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setConfirm("reject")}
                >
                  {t("leave.requests.reject")}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    if (!request || !onApprove) return;
                    onApprove({
                      id: request.id,
                      type: "LEAVE",
                      startDate: request.startDate,
                      endDate: request.endDate,
                    });
                  }}
                >
                  {t("leave.requests.approve")}
                </Button>
              </>
            ) : null}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={confirm === "reject"}
        onOpenChange={(next) => !next && setConfirm(null)}
        title={t("leave.decision.rejectTitle")}
        description={t("leave.decision.rejectDescription")}
        confirmLabel={t("leave.requests.reject")}
        confirmVariant="destructive"
        pending={decide.isPending}
        onConfirm={() => void runReject()}
      />
      <ConfirmDialog
        open={confirm === "cancel"}
        onOpenChange={(next) => !next && setConfirm(null)}
        title={t("leave.decision.cancelTitle")}
        description={t("leave.decision.cancelDescription")}
        confirmLabel={t("leave.requests.cancel")}
        confirmVariant="destructive"
        pending={cancel.isPending}
        onConfirm={() => void runCancel()}
      />
    </>
  );
}
