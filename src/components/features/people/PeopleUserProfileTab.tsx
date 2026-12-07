"use client";

import {
  Briefcase,
  CalendarClock,
  Fingerprint,
  Mail,
  MapPin,
  Pencil,
  User,
  UserCheck,
} from "lucide-react";

import { DetailCard, DetailFieldRow } from "@/components/cards/detail-ui";
import { ProfileAccessDenied } from "@/components/features/people/ProfileAccessDenied";
import { UserRoleAssignmentsCard } from "@/components/features/people/UserRoleAssignmentsCard";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";
import { canPerform } from "@/lib/rbac/allowed-actions";
import { USER_SHEET_ACTION } from "@/lib/people/user-actions";
import { ROLE } from "@/lib/rbac/roles";
import { useSessionRoles } from "@/store/sessionUserStore";
import type { PeopleUserOrg } from "@/hooks/usePeopleUserOrg";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

function UnsetValue({ showAdminHint }: { showAdminHint: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
      {showAdminHint ? (
        <span
          className="size-2 rounded-full bg-amber-500"
          title={t("people.profile.unsetAdminHint")}
          aria-hidden
        />
      ) : null}
      {t("people.profile.unset")}
    </span>
  );
}

function EditIconButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant="outline"
      className="size-7 text-muted-foreground"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      <Pencil className="size-3.5" aria-hidden />
    </Button>
  );
}

export function PeopleUserProfileTab({
  user,
  org,
  onEditAccount,
  onEditProfile,
  onDesignateInterim,
}: {
  user: UserResponseDto;
  org: PeopleUserOrg;
  onEditAccount: () => void;
  onEditProfile: () => void;
  onDesignateInterim?: (roleAssignmentId: string) => void;
}) {
  const sessionRoles = useSessionRoles();
  const showAdminHint =
    sessionRoles.includes(ROLE.SYS_ADMIN) || sessionRoles.includes(ROLE.GERANT);
  const allowed = user.allowedActions ?? [];
  const canEditAccount = canPerform(USER_SHEET_ACTION.accountUpdate, allowed);
  const canEditProfile = canPerform(USER_SHEET_ACTION.profileUpdate, allowed);
  const unset = <UnsetValue showAdminHint={showAdminHint} />;

  if (org.isPending) {
    return <Skeleton className="mt-4 h-48 w-full" />;
  }

  if (org.isForbidden) {
    return (
      <div className="mt-4">
        <ProfileAccessDenied />
      </div>
    );
  }

  return (
    <section className="mt-4" role="tabpanel">
      <div className="grid gap-3 md:grid-cols-2">
        <DetailCard
          title={t("people.profile.identityTitle")}
          icon={Fingerprint}
          action={
            canEditAccount ? (
              <EditIconButton
                label={t("people.profile.action.editAccount")}
                onClick={onEditAccount}
              />
            ) : undefined
          }
        >
          <DetailFieldRow
            icon={User}
            label={t("people.profile.field.firstName")}
            value={user.firstName || unset}
          />
          <DetailFieldRow
            icon={User}
            label={t("people.profile.field.lastName")}
            value={user.lastName || unset}
          />
          <DetailFieldRow
            icon={User}
            label={t("people.profile.field.gender")}
            value={
              user.gender === "F"
                ? t("people.form.genderF")
                : user.gender === "M"
                  ? t("people.form.genderM")
                  : unset
            }
          />
          <DetailFieldRow
            icon={Mail}
            label={t("people.profile.field.email")}
            value={user.email}
            valueClassName="text-primary"
          />
          <DetailFieldRow
            icon={CalendarClock}
            label={t("people.profile.field.timezone")}
            value={user.timezone ?? unset}
          />
          <DetailFieldRow
            icon={UserCheck}
            label={t("people.profile.field.status")}
            value={
              user.isActive
                ? t("people.status.active")
                : t("people.status.inactive")
            }
          />
        </DetailCard>

        <DetailCard
          title={t("people.profile.attachmentTitle")}
          icon={Briefcase}
          action={
            canEditProfile ? (
              <EditIconButton
                label={t("people.profile.action.editProfile")}
                disabled={!org.profile}
                onClick={onEditProfile}
              />
            ) : undefined
          }
        >
          <DetailFieldRow
            icon={Briefcase}
            label={t("people.profile.field.pole")}
            value={org.poleName ?? unset}
          />
          <DetailFieldRow
            icon={MapPin}
            label={t("people.profile.field.department")}
            value={org.departmentName ?? unset}
          />
          <DetailFieldRow
            icon={CalendarClock}
            label={t("people.profile.field.schedule")}
            value={org.scheduleName ?? unset}
          />
          <DetailFieldRow
            icon={User}
            label={t("people.profile.field.lead")}
            value={
              org.leadUserId ? (
                <UserChip userId={org.leadUserId} variant="name" />
              ) : (
                unset
              )
            }
          />
        </DetailCard>

        {(user.ledUsers?.length ?? 0) > 0 ? (
          <DetailCard
            title={t("people.profile.ledTitle")}
            icon={UserCheck}
            contentLayout="list"
            className="md:col-span-2"
          >
            <ul className="space-y-2">
              {user.ledUsers?.map((member) => (
                <li key={member.userId}>
                  <UserChip
                    user={{
                      fullName: member.fullName,
                    }}
                    variant="chip"
                  />
                </li>
              ))}
            </ul>
          </DetailCard>
        ) : null}

        <DetailCard
          title={t("people.roleAssignments.title")}
          icon={UserCheck}
          contentLayout="list"
          className="md:col-span-2"
        >
          <UserRoleAssignmentsCard
            embed
            userId={user.userId}
            allowedActions={user.allowedActions ?? []}
            onDesignateInterim={onDesignateInterim}
          />
        </DetailCard>
      </div>
    </section>
  );
}
