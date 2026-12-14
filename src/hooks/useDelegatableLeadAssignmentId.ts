"use client";

import { useMemo } from "react";

import { useUserRoleAssignments } from "@/hooks/useRoleAssignments";
import { useRoleList } from "@/hooks/useRoles";
import {
  defaultDelegatableAssignmentId,
  isDelegatableLeadRoleAssignment,
} from "@/lib/people/lead-delegation";
import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";

/**
 * Resolves the role-assignment id to delegate for interim (LEAD_COMP / LEAD_COMPETENCE).
 * Uses GET /users/:id summaries first, then the dedicated assignments list if needed.
 */
export function useDelegatableLeadAssignmentId(
  userId: string,
  summaries: RoleAssignmentSummaryDto[] | undefined,
) {
  const fromSummaries = useMemo(
    () => defaultDelegatableAssignmentId(summaries ?? []),
    [summaries],
  );

  const needsLookup = fromSummaries == null && userId.length > 0;
  const assignmentsQuery = useUserRoleAssignments(userId, { active: true }, needsLookup);
  const rolesQuery = useRoleList(needsLookup);

  return useMemo(() => {
    if (fromSummaries) return fromSummaries;

    const roleCodeById = new Map(
      (rolesQuery.data?.data ?? []).map((role) => [role.id, role.code]),
    );
    for (const row of assignmentsQuery.data?.data ?? []) {
      const roleCode = roleCodeById.get(row.roleId) ?? "";
      if (isDelegatableLeadRoleAssignment(roleCode, row.isDelegate)) {
        return row.id;
      }
    }
    return null;
  }, [assignmentsQuery.data, fromSummaries, rolesQuery.data]);
}