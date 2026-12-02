"use client";

import { AccountStatusBadge } from "@/components/common/AccountStatusBadge";
import { Button } from "@/components/ui/button";
import { canPerform } from "@/lib/rbac/allowed-actions";
import { USER_SHEET_ACTION } from "@/lib/people/user-actions";
import { t } from "@/i18n/t";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

import { UserAccountStatusConfirm } from "./UserAccountStatusConfirm";

function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "?"
  );
}

export function UserProfileHeader({
  user,
  poleLabel,
  departmentLabel,
  onEditAccount,
}: {
  user: UserResponseDto;
  poleLabel: string | null;
  departmentLabel: string | null;
  onEditAccount: () => void;
}) {
  const allowed = user.allowedActions ?? [];
  const canEditAccount = canPerform(USER_SHEET_ACTION.accountUpdate, allowed);
  const canToggleStatus = canPerform(USER_SHEET_ACTION.statusUpdate, allowed);

  const orgLine = [poleLabel, departmentLabel].filter(Boolean).join(" · ");

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 gap-3">
          <span
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold"
            aria-hidden
          >
            {initials(user.fullName)}
          </span>
          <div className="min-w-0 space-y-1">
            <h1 className="text-lg font-semibold tracking-tight">{user.fullName}</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <AccountStatusBadge isActive={user.isActive} />
              {orgLine ? (
                <span className="text-xs text-muted-foreground">{orgLine}</span>
              ) : null}
              {user.timezone ? (
                <span className="text-xs text-muted-foreground">{user.timezone}</span>
              ) : null}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {canEditAccount ? (
            <Button type="button" variant="outline" onClick={onEditAccount}>
              {t("people.profile.action.editAccount")}
            </Button>
          ) : null}
          {canToggleStatus ? (
            <UserAccountStatusConfirm
              userId={user.userId}
              fullName={user.fullName}
              isActive={user.isActive}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}