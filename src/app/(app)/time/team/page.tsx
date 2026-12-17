"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";

import { CatalogPageFallback } from "@/components/auth/CatalogReadGate";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { TimeTeamClient } from "@/components/features/time/TimeTeamClient";
import { useMyPermissions } from "@/hooks/useMyPermissions";
import { canAccessTimeTeamPage } from "@/lib/requests/team-requests-access";
import {
  useSessionLedUserIds,
  useSessionRoleAssignments,
  useSessionRoles,
} from "@/store/sessionUserStore";

export default function TimeTeamPage() {
  const router = useRouter();
  const ledUserIds = useSessionLedUserIds();
  const roles = useSessionRoles();
  const assignments = useSessionRoleAssignments();
  const permissionsQuery = useMyPermissions();

  useEffect(() => {
    if (
      permissionsQuery.isPending ||
      permissionsQuery.isError ||
      !permissionsQuery.data ||
      permissionsQuery.data.error ||
      !permissionsQuery.data.data
    ) {
      return;
    }
    if (
      !canAccessTimeTeamPage(
        permissionsQuery.data.data.permissions,
        ledUserIds,
        assignments,
        roles,
      )
    ) {
      router.replace("/forbidden");
    }
  }, [
    assignments,
    ledUserIds,
    permissionsQuery.data,
    permissionsQuery.isError,
    permissionsQuery.isPending,
    roles,
    router,
  ]);

  return (
    <>
      <PageBreadcrumb
        pageTitle="Équipe"
        pageDescription="Présence, demandes et timesheets de l’équipe."
      />
      <Suspense fallback={<CatalogPageFallback />}>
        <TimeTeamClient
          access={{ permissions: [], ledUserIds, roles, assignments }}
        />
      </Suspense>
    </>
  );
}
