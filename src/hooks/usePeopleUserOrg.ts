"use client";

import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { useCompetencyPoleList } from "@/hooks/useCompetencyPoles";
import { useDepartmentList } from "@/hooks/useDepartments";
import { useOrgMemberProfile } from "@/hooks/useOrgMemberProfile";
import { useScheduleProfiles } from "@/hooks/useScheduleProfiles";
import type { OrgMemberProfileDto } from "@/types/dto/organization/org-member-profile.dto";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

/** Minimal user shape for org resolution (fiche people, onboarding, etc.). */
export type PeopleUserOrgSource = Pick<UserResponseDto, "userId" | "org">;

export type PeopleUserOrg = {
  profile: OrgMemberProfileDto | null;
  poleName: string | null;
  departmentName: string | null;
  scheduleName: string | null;
  isPending: boolean;
  isForbidden: boolean;
};

export function usePeopleUserOrg(
  userId: string,
  user: PeopleUserOrgSource | null,
): PeopleUserOrg {
  // Fire as soon as the userId is known (from the route params), not after the
  // user query resolves: the reference lists (poles/departments/schedules) have
  // no dependency on `user`, and the profile only needs `userId`.
  const enabled = userId.length > 0;
  const profileQuery = useOrgMemberProfile(userId, enabled);
  const polesQuery = useCompetencyPoleList(undefined, enabled);
  const departmentsQuery = useDepartmentList(enabled);
  const scheduleQuery = useScheduleProfiles(enabled);

  const profile =
    profileQuery.data?.error || !profileQuery.data?.data
      ? null
      : profileQuery.data.data;

  const poleId = profile?.poleId ?? user?.org.poleId ?? null;
  const pole = poleId
    ? (polesQuery.data?.data?.find((item) => item.id === poleId) ?? null)
    : null;
  const departmentName = pole
    ? (departmentsQuery.data?.data?.find((d) => d.id === pole.departmentId)?.name ??
      null)
    : null;

  const scheduleId = profile?.scheduleProfileId ?? user?.org.scheduleProfileId ?? null;
  const scheduleName = scheduleId
    ? (scheduleQuery.data?.data?.find((item) => item.id === scheduleId)?.name ??
      null)
    : null;

  const code = profileQuery.data?.code;
  const isForbidden =
    profileQuery.data?.error === true &&
    (code === ErrorCode.RESOURCE_FORBIDDEN || code === ErrorCode.PERMISSION_DENIED);

  return {
    profile,
    poleName: pole?.name ?? null,
    departmentName,
    scheduleName,
    isPending: profileQuery.isPending,
    isForbidden,
  };
}
