"use client";

import { useState } from "react";
import {
  Briefcase,
  Globe,
  Mail,
  MapPin,
  MoreHorizontal,
  Pencil,
  UserRoundCheck,
  UserRoundX,
} from "lucide-react";

import { AccountStatusBadge } from "@/components/common/AccountStatusBadge";
import { UserAccountStatusConfirm } from "@/components/features/people/UserAccountStatusConfirm";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";
import { canPerform } from "@/lib/rbac/allowed-actions";
import { USER_SHEET_ACTION } from "@/lib/people/user-actions";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

export function UserProfileHeader({
  user,
  poleLabel,
  departmentLabel,
  canOpenProfileForm,
  onEditAccount,
  onEditProfile,
  onDesignateInterim,
}: {
  user: UserResponseDto;
  poleLabel: string | null;
  departmentLabel: string | null;
  canOpenProfileForm: boolean;
  onEditAccount: () => void;
  onEditProfile: () => void;
  onDesignateInterim?: () => void;
}) {
  const allowed = user.allowedActions ?? [];
  const canEditAccount = canPerform(USER_SHEET_ACTION.accountUpdate, allowed);
  const canEditProfile = canPerform(USER_SHEET_ACTION.profileUpdate, allowed);
  const canToggleStatus = canPerform(USER_SHEET_ACTION.statusUpdate, allowed);
  const canDesignate = Boolean(onDesignateInterim);
  const [statusOpen, setStatusOpen] = useState(false);
  const showMenu = canEditAccount || canEditProfile || canToggleStatus || canDesignate;

  return (
    <>
      <section className="flex flex-wrap items-center gap-5 rounded-xl border border-border bg-card p-2 sm:flex-nowrap">
        <Avatar
          name={user.fullName}
          size="xl"
          statusClassName={cn(
            "size-3.5",
            user.isActive ? "bg-emerald-500" : "bg-muted-foreground",
          )}
        />

        <div className="min-w-0 flex-1 space-y-1.5">
          <h1 className="flex flex-wrap items-center gap-2 text-lg font-medium text-foreground">
            {[user.firstName, user.lastName].filter(Boolean).join(" ") || user.fullName}
            {user.isPoleLead ? (
              <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-900 dark:bg-sky-950 dark:text-sky-200">
                {t("people.badge.lead")}
              </span>
            ) : null}
            <AccountStatusBadge isActive={user.isActive} />
          </h1>
          <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Mail className="size-3.5 shrink-0" aria-hidden />
              {user.email}
            </span>
            {poleLabel ? (
              <span className="inline-flex items-center gap-1">
                <Briefcase className="size-3.5 shrink-0" aria-hidden />
                {poleLabel}
              </span>
            ) : null}
            {departmentLabel ? (
              <span className="hidden items-center gap-1 sm:inline-flex">
                <MapPin className="size-3.5 shrink-0" aria-hidden />
                {departmentLabel}
              </span>
            ) : null}
            {user.timezone ? (
              <span className="hidden items-center gap-1 sm:inline-flex">
                <Globe className="size-3.5 shrink-0" aria-hidden />
                {user.timezone}
              </span>
            ) : null}
          </div>
        </div>

        {showMenu ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                aria-label={t("people.user.actionsMenu")}
              >
                <MoreHorizontal data-icon="inline-start" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
              {canEditAccount ? (
                <DropdownMenuItem onSelect={onEditAccount}>
                  <Pencil aria-hidden />
                  {t("people.profile.action.editAccount")}
                </DropdownMenuItem>
              ) : null}
              {canEditProfile ? (
                <DropdownMenuItem
                  disabled={!canOpenProfileForm}
                  onSelect={onEditProfile}
                >
                  <Pencil aria-hidden />
                  {t("people.profile.action.editProfile")}
                </DropdownMenuItem>
              ) : null}
              {canDesignate ? (
                <DropdownMenuItem onSelect={onDesignateInterim}>
                  <UserRoundCheck aria-hidden />
                  {t("people.profile.action.designateInterim")}
                </DropdownMenuItem>
              ) : null}
              {canToggleStatus && user.isActive ? (
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setStatusOpen(true)}
                >
                  <UserRoundX aria-hidden />
                  {t("people.action.deactivate")}
                </DropdownMenuItem>
              ) : null}
              {canToggleStatus && !user.isActive ? (
                <DropdownMenuItem onSelect={() => setStatusOpen(true)}>
                  <UserRoundCheck aria-hidden />
                  {t("people.action.reactivate")}
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </section>

      <UserAccountStatusConfirm
        hideTrigger
        open={statusOpen}
        onOpenChange={setStatusOpen}
        userId={user.userId}
        fullName={user.fullName}
        isActive={user.isActive}
      />
    </>
  );
}
