"use client";

import { UserChip } from "@/components/features/organization/departments/UserChip";
import CompactContentLayout from "@/components/cards/CompactContentLayout";
import { Button } from "@/components/ui/button";
import { canPerform } from "@/lib/rbac/allowed-actions";
import { USER_SHEET_ACTION } from "@/lib/people/user-actions";
import { t } from "@/i18n/t";
import { ROLE } from "@/lib/rbac/roles";
import { useSessionRoles } from "@/store/sessionUserStore";

function UnsetValue({ showAdminHint }: { showAdminHint: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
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

export function UserAttachmentCard({
  poleLabel,
  departmentLabel,
  leadUserId,
  pmUserId,
  scheduleName,
  allowedActions,
  onEditProfile,
}: {
  poleLabel: string | null;
  departmentLabel: string | null;
  leadUserId: string | null;
  pmUserId: string | null;
  scheduleName: string | null;
  allowedActions: string[];
  onEditProfile: () => void;
}) {
  const sessionRoles = useSessionRoles();
  const showAdminHint =
    sessionRoles.includes(ROLE.SYS_ADMIN) ||
    sessionRoles.includes(ROLE.GERANT);
  const canEdit = canPerform(USER_SHEET_ACTION.profileUpdate, allowedActions);

  return (
    <CompactContentLayout
      title={t("people.profile.attachmentTitle")}
      actions={
        canEdit ? (
          <Button type="button" size="sm" variant="outline" onClick={onEditProfile}>
            {t("people.profile.action.editProfile")}
          </Button>
        ) : null
      }
    >
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">{t("people.profile.field.pole")}</dt>
          <dd className="mt-0.5">
            {poleLabel ? (
              <span>
                {poleLabel}
                {departmentLabel ? (
                  <span className="text-muted-foreground"> · {departmentLabel}</span>
                ) : null}
              </span>
            ) : (
              <UnsetValue showAdminHint={showAdminHint} />
            )}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("people.profile.field.schedule")}</dt>
          <dd className="mt-0.5">
            {scheduleName ?? <UnsetValue showAdminHint={showAdminHint} />}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("people.profile.field.lead")}</dt>
          <dd className="mt-0.5">
            {leadUserId ? (
              <UserChip userId={leadUserId} variant="name" />
            ) : (
              <UnsetValue showAdminHint={showAdminHint} />
            )}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("people.profile.field.pm")}</dt>
          <dd className="mt-0.5">
            {pmUserId ? (
              <UserChip userId={pmUserId} variant="name" />
            ) : (
              <UnsetValue showAdminHint={showAdminHint} />
            )}
          </dd>
        </div>
      </dl>
    </CompactContentLayout>
  );
}