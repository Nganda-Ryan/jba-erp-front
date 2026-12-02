"use client";

import { useMemo, useState } from "react";

import { DrawerUserAccountForm } from "@/components/features/people/DrawerUserAccountForm";
import { DrawerUserProfileForm } from "@/components/features/people/DrawerUserProfileForm";
import { ProfileAccessDenied } from "@/components/features/people/ProfileAccessDenied";
import { UserAttachmentCard } from "@/components/features/people/UserAttachmentCard";
import { UserRoleAssignmentsCard } from "@/components/features/people/UserRoleAssignmentsCard";
import { UserProfileHeader } from "@/components/features/people/UserProfileHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { useDepartmentList } from "@/hooks/useDepartments";
import { useCompetencyPoleList } from "@/hooks/useCompetencyPoles";
import { useOrgMemberProfile } from "@/hooks/useOrgMemberProfile";
import { useScheduleProfiles } from "@/hooks/useScheduleProfiles";
import type { OrgMemberProfileDto } from "@/types/dto/organization/org-member-profile.dto";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

export function PeopleUserProfileTab({ user }: { user: UserResponseDto }) {
  const profileQuery = useOrgMemberProfile(user.userId);
  const departmentsQuery = useDepartmentList();
  const polesQuery = useCompetencyPoleList();
  const scheduleQuery = useScheduleProfiles();

  const [accountOpen, setAccountOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profile: OrgMemberProfileDto | null =
    profileQuery.data?.error || !profileQuery.data?.data
      ? null
      : profileQuery.data.data;

  const pole = useMemo(() => {
    const poleId = profile?.poleId ?? user.org.poleId;
    if (!poleId) return null;
    return polesQuery.data?.data?.find((item) => item.id === poleId) ?? null;
  }, [profile?.poleId, user.org.poleId, polesQuery.data?.data]);

  const departmentName = useMemo(() => {
    if (!pole) return null;
    return (
      departmentsQuery.data?.data?.find((d) => d.id === pole.departmentId)?.name ??
      null
    );
  }, [pole, departmentsQuery.data?.data]);

  const scheduleName = useMemo(() => {
    const id = profile?.scheduleProfileId ?? user.org.scheduleProfileId;
    if (!id) return null;
    return scheduleQuery.data?.data?.find((item) => item.id === id)?.name ?? null;
  }, [profile, user.org.scheduleProfileId, scheduleQuery.data?.data]);

  const leadUserId = profile?.leadUserId ?? user.org.leadUserId;

  const profileCode = profileQuery.data?.code;
  const profileForbidden =
    profileQuery.data?.error === true &&
    (profileCode === ErrorCode.RESOURCE_FORBIDDEN ||
      profileCode === ErrorCode.PERMISSION_DENIED);

  return (
    <div className="flex flex-col gap-3">
      <UserProfileHeader
        user={user}
        poleLabel={pole?.name ?? null}
        departmentLabel={departmentName}
        onEditAccount={() => setAccountOpen(true)}
      />
      {profileQuery.isPending ? (
        <Skeleton className="h-48 w-full" />
      ) : profileForbidden ? (
        <ProfileAccessDenied />
      ) : (
        <>
          <UserAttachmentCard
            poleLabel={pole?.name ?? null}
            departmentLabel={departmentName}
            leadUserId={leadUserId}
            scheduleName={scheduleName}
            allowedActions={user.allowedActions ?? []}
            onEditProfile={() => setProfileOpen(true)}
          />
          <UserRoleAssignmentsCard
            userId={user.userId}
            allowedActions={user.allowedActions ?? []}
          />
        </>
      )}

      <DrawerUserAccountForm
        open={accountOpen}
        user={user}
        onOpenChange={setAccountOpen}
        onSaved={() => setAccountOpen(false)}
      />

      {profile ? (
        <DrawerUserProfileForm
          open={profileOpen}
          userId={user.userId}
          profile={profile}
          onOpenChange={setProfileOpen}
          onSaved={() => setProfileOpen(false)}
        />
      ) : null}
    </div>
  );
}