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
  useRemoteRequest,
  useRemoteRequestCancel,
  useRemoteRequestDecide,
} from "@/hooks/useRemoteRequests";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  formatBusinessDate,
  formatBusinessDateTime,
  formatPeriod,
} from "@/lib/time";
import { useSessionUser } from "@/store/sessionUserStore";

type ConfirmKind = "reject" | "cancel" | null;

export function DrawerRemoteRequestDetail({
  open,
  onOpenChange,
  requestId,
  canDecideRole,
  onApprove,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: string | null;
  canDecideRole: boolean;
  onApprove?: (request: {
    id: string;
    type: "REMOTE";
    startDate: string;
    endDate: string;
  }) => void;
}) {
  const session = useSessionUser();
  const detail = useRemoteRequest(requestId, open && Boolean(requestId));
  const request = detail.data?.error ? null : detail.data?.data;
  const decide = useRemoteRequestDecide(requestId ?? "");
  const cancel = useRemoteRequestCancel();
  const [confirm, setConfirm] = useState<ConfirmKind>(null);

  const timezone = session?.timezone ?? "UTC";
  const currentUserId = session?.userId ?? "";
  const canDecide = request
    ? canDecideRole &&
      request.status === "PENDING" &&
      request.userId !== currentUserId
    : false;
  const canCancel = request
    ? request.userId === currentUserId &&
      (request.status === "PENDING" || request.status === "APPROVED")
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
            <DrawerTitle>{t("remote.detail.title")}</DrawerTitle>
          </DrawerHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {detail.isPending ? (
              <Skeleton className="h-40 w-full" />
            ) : !request ? (
              <p className="text-sm text-destructive" role="alert">
                {detail.data?.error
                  ? getApiErrorMessage(detail.data, t("remote.detail.missing"))
                  : t("remote.detail.missing")}
              </p>
            ) : (
              <>
                <div className="space-y-2 text-sm">
                  <p className="font-medium">
                    {formatPeriod(request.startDate, request.endDate)}
                  </p>
                  <DomainStatusBadge code={request.status} />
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
                    {t("remote.detail.timeline")}
                  </h3>
                  <ol className="space-y-3 border-l border-border pl-4 text-sm">
                    <li>
                      <p className="font-medium">
                        {t("remote.detail.submitted")}
                      </p>
                      <p className="text-muted-foreground">
                        {formatBusinessDateTime(request.createdAt, timezone)}
                      </p>
                    </li>
                    {request.decidedAt && request.status !== "CANCELLED" ? (
                      <li>
                        <p className="font-medium">
                          {request.status === "REJECTED"
                            ? t("remote.detail.rejected")
                            : t("remote.detail.approved")}
                        </p>
                        <p className="inline-flex flex-wrap items-center gap-1 text-muted-foreground">
                          <span>
                            {formatBusinessDateTime(request.decidedAt, timezone)}
                          </span>
                          {request.decidedByUserId ? (
                            <>
                              <span>{t("remote.detail.byPrefix")}</span>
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
                          {t("remote.detail.cancelled")}
                        </p>
                        <p className="text-muted-foreground">
                          {formatBusinessDateTime(request.updatedAt, timezone)}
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
                      type: "REMOTE",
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
        description={t("remote.decision.cancelDescription")}
        confirmLabel={t("leave.requests.cancel")}
        confirmVariant="destructive"
        pending={cancel.isPending}
        onConfirm={() => void runCancel()}
      />
    </>
  );
}
