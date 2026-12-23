"use client";

import {
  Briefcase,
  CalendarClock,
  Fingerprint,
  Mail,
  MapPin,
  Pencil,
  User,
} from "lucide-react";

import { DetailCard, DetailFieldRow } from "@/components/cards/detail-ui";
import { UserRoleAssignmentsCard } from "@/components/features/people/UserRoleAssignmentsCard";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";
import { formatOrgDisplayName } from "@/lib/organization/format-org-label";
import { ROLE } from "@/lib/rbac/roles";
import { useSessionRoles } from "@/store/sessionUserStore";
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
  canEditAccount,
  canEditProfile,
  canViewRoleAssignments,
  canAssignRoles,
  isSelf,
  canDesignateInterim,
  onEditAccount,
  onEditProfile,
  onDesignateInterim,
}: {
  user: UserResponseDto;
  canEditAccount: boolean;
  canEditProfile: boolean;
  canViewRoleAssignments: boolean;
  canAssignRoles: boolean;
  isSelf?: boolean;
  canDesignateInterim: boolean;
  onEditAccount: () => void;
  onEditProfile: () => void;
  onDesignateInterim?: (roleAssignmentId: string | undefined) => void;
}) {
  const sessionRoles = useSessionRoles();
  const showAdminHint =
    sessionRoles.includes(ROLE.SYS_ADMIN) || sessionRoles.includes(ROLE.GERANT);
  const unset = <UnsetValue showAdminHint={showAdminHint} />;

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
            label={t("people.profile.field.fullName")}
            value={user.fullName.trim() ? user.fullName : unset}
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
        </DetailCard>

        <DetailCard
          title={t("people.profile.attachmentTitle")}
          icon={Briefcase}
          action={
            canEditProfile ? (
              <EditIconButton
                label={t("people.profile.action.editProfile")}
                disabled={!user.org.scheduleProfileId}
                onClick={onEditProfile}
              />
            ) : undefined
          }
        >
          <DetailFieldRow
            icon={Briefcase}
            label={t("people.profile.field.pole")}
            value={formatOrgDisplayName(user.org.poleName) ?? unset}
          />
          <DetailFieldRow
            icon={MapPin}
            label={t("people.profile.field.department")}
            value={formatOrgDisplayName(user.org.departmentName) ?? unset}
          />
          <DetailFieldRow
            icon={CalendarClock}
            label={t("people.profile.field.schedule")}
            value={user.org.scheduleName ?? unset}
          />
        </DetailCard>

        {canViewRoleAssignments ? (
          <UserRoleAssignmentsCard
            className="md:col-span-2"
            userId={user.userId}
            canAssign={canAssignRoles}
            isSelf={isSelf}
            canDesignateInterim={canDesignateInterim}
            onDesignateInterim={onDesignateInterim}
          />
        ) : null}
      </div>
    </section>
  );
}
