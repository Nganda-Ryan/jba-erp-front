"use client";

import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUserStatus } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  isPermissionDenied,
  refreshAppSessionAfterDenied,
} from "@/lib/api/permission-denied";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { hasSomeRole, USER_ACCOUNT_ADMIN_ROLES } from "@/lib/rbac/roles";
import { useSessionRoles, useSessionUser } from "@/store/sessionUserStore";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

export function PeopleRowActions({ user }: { user: UserResponseDto }) {
  const router = useRouter();
  const sessionUser = useSessionUser();
  const sessionRoles = useSessionRoles();
  const mutation = useUserStatus(user.userId);
  const isSelf = sessionUser?.userId === user.userId;
  const canManageAccounts = hasSomeRole(sessionRoles, USER_ACCOUNT_ADMIN_ROLES);
  const [confirmMode, setConfirmMode] = useState<"deactivate" | "reactivate" | null>(
    null,
  );
  const [dialogError, setDialogError] = useState<string | null>(null);

  function closeDialog() {
    setConfirmMode(null);
    setDialogError(null);
  }

  async function confirmStatusChange() {
    if (!confirmMode) return;
    const nextActive = confirmMode === "reactivate";
    const toastId = toast.loading(
      nextActive ? t("people.status.reactivating") : t("people.status.deactivating"),
    );
    const res = await mutation.mutateAsync({ isActive: nextActive });
    if (res.error) {
      if (res.code === ErrorCode.LAST_ADMIN_OR_SELF && !nextActive) {
        setDialogError(getApiErrorMessage(res, t("errors.USER_1116")));
        toast.dismiss(toastId);
        return;
      }
      toast.error(getApiErrorMessage(res, t("errors.users.status")), {
        id: toastId,
      });
      if (isPermissionDenied(res)) {
        closeDialog();
        void refreshAppSessionAfterDenied(() => router.refresh());
      }
      return;
    }
    toast.success(
      nextActive ? t("people.status.reactivated") : t("people.status.deactivated"),
      { id: toastId },
    );
    closeDialog();
  }

  return (
  <>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 text-muted-foreground"
          aria-label={t("people.table.actions")}
          onClick={(event) => event.stopPropagation()}
        >
          <MoreHorizontal size={16} aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
        <DropdownMenuItem asChild>
          <Link href={`/people/${user.userId}`}>{t("people.action.view")}</Link>
        </DropdownMenuItem>
        {canManageAccounts && !isSelf && user.isActive ? (
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={() => {
              setDialogError(null);
              setConfirmMode("deactivate");
            }}
          >
            {t("people.action.deactivate")}
          </DropdownMenuItem>
        ) : null}
        {canManageAccounts && !isSelf && !user.isActive ? (
          <DropdownMenuItem
            onSelect={() => {
              setDialogError(null);
              setConfirmMode("reactivate");
            }}
          >
            {t("people.action.reactivate")}
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>

    <ConfirmDialog
      open={confirmMode === "deactivate"}
      onOpenChange={(open) => {
        if (!open) closeDialog();
      }}
      title={t("people.deactivate.title")}
      description={
        <div className="flex flex-col gap-2 text-left">
          <p>{t("people.deactivate.intro", undefined, { name: user.fullName })}</p>
          <ul className="list-inside list-disc text-sm">
            <li>{t("people.deactivate.effectSessions")}</li>
            <li>{t("people.deactivate.effectPortal")}</li>
            <li>{t("people.deactivate.effectTelegram")}</li>
            <li>{t("people.deactivate.effectDelegations")}</li>
          </ul>
          {dialogError ? (
            <p className="text-sm text-destructive" role="alert">
              {dialogError}
            </p>
          ) : null}
        </div>
      }
      confirmLabel={t("people.deactivate.confirm")}
      confirmVariant="destructive"
      pending={mutation.isPending}
      onConfirm={() => void confirmStatusChange()}
    />

    <ConfirmDialog
      open={confirmMode === "reactivate"}
      onOpenChange={(open) => {
        if (!open) closeDialog();
      }}
      title={t("people.reactivate.title")}
      description={t("people.reactivate.description", undefined, {
        name: user.fullName,
      })}
      confirmLabel={t("people.reactivate.confirm")}
      pending={mutation.isPending}
      onConfirm={() => void confirmStatusChange()}
    />
  </>
  );
}