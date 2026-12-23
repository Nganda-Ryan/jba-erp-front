"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useUserStatus } from "@/hooks/useUsers";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";

export function UserAccountStatusConfirm({
  userId,
  fullName,
  isActive,
  hasActivatedBefore = true,
  disabled = false,
  hideTrigger = false,
  open: openProp,
  onOpenChange,
  onStatusChanged,
}: {
  userId: string;
  fullName: string;
  isActive: boolean;
  /** False for a newly created account that has never been activated. */
  hasActivatedBefore?: boolean;
  disabled?: boolean;
  hideTrigger?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onStatusChanged?: (user: { userId: string; isActive: boolean }) => void;
}) {
  const router = useRouter();
  const mutation = useUserStatus(userId);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const isFirstActivation = !isActive && !hasActivatedBefore;

  return (
    <>
      {hideTrigger ? null : (
        <Button
          type="button"
          variant={isActive ? "destructive" : "default"}
          disabled={disabled || mutation.isPending}
          onClick={() => setOpen(true)}
        >
          {isActive
            ? t("people.action.deactivate")
            : t("people.action.reactivate")}
        </Button>
      )}
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={
          isActive
            ? t("people.deactivate.title")
            : isFirstActivation
              ? t("people.activate.title")
              : t("people.reactivate.title")
        }
        description={
          isActive ? (
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>{t("people.deactivate.intro", undefined, { name: fullName })}</p>
              <ul className="list-inside list-disc space-y-1">
                <li>{t("people.deactivate.effectSessions")}</li>
                <li>{t("people.deactivate.effectPortal")}</li>
                <li>{t("people.deactivate.effectTelegram")}</li>
                <li>{t("people.deactivate.effectDelegations")}</li>
              </ul>
            </div>
          ) : isFirstActivation ? (
            t("people.activate.description", undefined, { name: fullName })
          ) : (
            t("people.reactivate.description", undefined, { name: fullName })
          )
        }
        confirmLabel={
          isActive
            ? t("people.deactivate.confirm")
            : isFirstActivation
              ? t("people.activate.confirm")
              : t("people.reactivate.confirm")
        }
        confirmVariant={isActive ? "destructive" : "default"}
        pending={mutation.isPending}
        onConfirm={() => {
          const toastId = toast.loading(
            isActive
              ? t("people.status.deactivating")
              : isFirstActivation
                ? t("people.status.activating")
                : t("people.status.reactivating"),
          );
          void mutation.mutateAsync({ isActive: !isActive }).then((res) => {
            if (res.error) {
              applyApiMutationError({
                res,
                router,
                toastId,
                fallbackMessage: t("errors.users.status"),
              });
              return;
            }
            toast.success(
              isActive
                ? t("people.status.deactivated")
                : isFirstActivation
                  ? t("people.status.activated")
                  : t("people.status.reactivated"),
              { id: toastId },
            );
            if (res.data) {
              onStatusChanged?.({
                userId: res.data.userId,
                isActive: res.data.isActive,
              });
            }
            setOpen(false);
          });
        }}
      />
    </>
  );
}