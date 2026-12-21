"use client";

import { useRef, useState } from "react";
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
  useAbsence,
  useAbsenceCancel,
  useAbsenceJustificationUpload,
} from "@/hooks/useAbsences";
import { useEffectivePermissions } from "@/hooks/useMyPermissions";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import {
  canCancelAbsence,
  canDownloadAbsenceJustification,
  canUploadAbsenceJustification,
} from "@/lib/absence/absence-actions";
import { ABSENCE_JUSTIFICATION_MIME_TYPES } from "@/lib/absence/justification-file";
import { toAbsenceDomainStatus } from "@/lib/absence/status";
import {
  formatAbsencePeriod,
  formatBusinessDateTime,
} from "@/lib/time";
import { useSessionUser } from "@/store/sessionUserStore";

export function DrawerAbsenceDetail({
  open,
  onOpenChange,
  absenceId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  absenceId: string | null;
}) {
  const session = useSessionUser();
  const permissions = useEffectivePermissions();
  const detail = useAbsence(absenceId, open && Boolean(absenceId));
  const absence = detail.data?.error ? null : detail.data?.data;
  const cancel = useAbsenceCancel();
  const upload = useAbsenceJustificationUpload(absenceId ?? "");
  const inputRef = useRef<HTMLInputElement>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const timezone = session?.timezone ?? "UTC";
  const currentUserId = session?.userId ?? "";
  const canCancel = absence
    ? canCancelAbsence(absence, currentUserId, permissions)
    : false;
  const canUpload = absence
    ? canUploadAbsenceJustification(absence, currentUserId, permissions)
    : false;
  const canDownload = absence
    ? canDownloadAbsenceJustification(
        absence,
        currentUserId,
        permissions,
      )
    : false;

  async function runCancel() {
    if (!absenceId) return;
    const toastId = toast.loading(t("absence.decision.cancelling"));
    const res = await cancel.mutateAsync(absenceId);
    if (res.error) {
      applyApiMutationError({
        res,
        fallbackMessage: t("absence.decision.cancelling"),
        toastId,
      });
      return;
    }
    toast.success(t("absence.decision.cancelled"), { id: toastId });
    setConfirmCancel(false);
    onOpenChange(false);
  }

  async function onFileChange(file: File | undefined) {
    if (!file || !absenceId) return;
    if (!ABSENCE_JUSTIFICATION_MIME_TYPES.has(file.type)) {
      toast.error(t("errors.absence.fileInvalid"));
      return;
    }
    const formData = new FormData();
    formData.append("document", file);
    const toastId = toast.loading(t("absence.detail.uploading"));
    const res = await upload.mutateAsync(formData);
    if (inputRef.current) inputRef.current.value = "";
    if (res.error) {
      if (res.code === ErrorCode.SIGNATURE_DOCUMENT_INVALID) {
        toast.error(t("errors.absence.fileInvalid"), { id: toastId });
        return;
      }
      applyApiMutationError({
        res,
        fallbackMessage: t("absence.detail.uploading"),
        toastId,
      });
      return;
    }
    toast.success(t("absence.detail.uploaded"), { id: toastId });
  }

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
          <DrawerHeader className="border-b border-border px-4">
            <DrawerTitle>{t("absence.detail.title")}</DrawerTitle>
          </DrawerHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {detail.isPending ? (
              <Skeleton className="h-40 w-full" />
            ) : !absence ? (
              <p className="text-sm text-destructive" role="alert">
                {detail.data?.error
                  ? getApiErrorMessage(detail.data, t("absence.detail.missing"))
                  : t("absence.detail.missing")}
              </p>
            ) : (
              <>
                <div className="space-y-2 text-sm">
                  <p className="font-medium">
                    {formatAbsencePeriod(
                      absence.startDate,
                      absence.endDate,
                      absence.startTime,
                      absence.endTime,
                    )}
                  </p>
                  <DomainStatusBadge
                    code={toAbsenceDomainStatus(absence.status)}
                  />
                  {absence.notifiedOnTime === true ? (
                    <p className="text-muted-foreground">
                      {t("absence.detail.notified")}
                    </p>
                  ) : null}
                  {absence.notifiedOnTime === false ? (
                    <p className="text-muted-foreground">
                      {t("absence.detail.unnotified")}
                    </p>
                  ) : null}
                  <p className="text-muted-foreground">
                    {absence.requesterName ? (
                      <UserChip
                        user={{ fullName: absence.requesterName }}
                        variant="name"
                      />
                    ) : (
                      <span className="text-muted-foreground">
                        {t("people.userChip.unavailable")}
                      </span>
                    )}
                  </p>
                  <p className="text-muted-foreground">
                    {absence.justificationState === "RECEIVED"
                      ? t("absence.requests.justificationReceived")
                      : t("absence.requests.justificationAwaiting")}
                  </p>
                </div>

                <section className="space-y-2">
                  <h3 className="text-sm font-semibold">
                    {t("absence.detail.timeline")}
                  </h3>
                  <ol className="space-y-3 border-l border-border pl-4 text-sm">
                    <li>
                      <p className="font-medium">
                        {t("absence.detail.declared")}
                      </p>
                      <p className="text-muted-foreground">
                        {formatBusinessDateTime(absence.createdAt, timezone)}
                      </p>
                    </li>
                    <li>
                      <p className="font-medium">{t("absence.detail.dueAt")}</p>
                      <p className="text-muted-foreground">
                        {formatBusinessDateTime(
                          absence.justificationDueAt,
                          timezone,
                        )}
                      </p>
                    </li>
                    {absence.justificationUploadedAt ? (
                      <li>
                        <p className="font-medium">
                          {t("absence.detail.justified")}
                        </p>
                        <p className="text-muted-foreground">
                          {formatBusinessDateTime(
                            absence.justificationUploadedAt,
                            timezone,
                          )}
                        </p>
                      </li>
                    ) : null}
                    {absence.status === "CANCELLED" ? (
                      <li>
                        <p className="font-medium">
                          {t("absence.detail.cancelled")}
                        </p>
                        <p className="text-muted-foreground">
                          {formatBusinessDateTime(absence.updatedAt, timezone)}
                        </p>
                      </li>
                    ) : null}
                    <li>
                      <p className="text-muted-foreground">
                        {formatAbsencePeriod(
                          absence.startDate,
                          absence.endDate,
                          absence.startTime,
                          absence.endTime,
                        )}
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
              {t("absence.detail.close")}
            </Button>
            {absence && canDownload ? (
              <Button type="button" variant="outline" asChild>
                <a
                  href={`/api/absences/${absence.id}/justification`}
                  rel="noopener"
                >
                  {t("absence.detail.download")}
                </a>
              </Button>
            ) : null}
            {absence && canUpload ? (
              <>
                <input
                  ref={inputRef}
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  className="sr-only"
                  aria-label={t("absence.detail.fileHelp")}
                  onChange={(event) =>
                    void onFileChange(event.target.files?.[0])
                  }
                  disabled={upload.isPending}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={upload.isPending}
                  onClick={() => inputRef.current?.click()}
                >
                  {absence.justificationUploadedAt
                    ? t("absence.detail.replace")
                    : t("absence.detail.upload")}
                </Button>
              </>
            ) : null}
            {absence && canCancel ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmCancel(true)}
              >
                {t("absence.requests.cancel")}
              </Button>
            ) : null}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title={t("absence.decision.cancelTitle")}
        description={t("absence.decision.cancelDescription")}
        confirmLabel={t("absence.requests.cancel")}
        confirmVariant="destructive"
        pending={cancel.isPending}
        onConfirm={() => void runCancel()}
      />
    </>
  );
}
