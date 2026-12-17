"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";

import { CatalogPageFallback } from "@/components/auth/CatalogReadGate";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { TimeTeamClient } from "@/components/features/time/TimeTeamClient";
import { useMyPermissions } from "@/hooks/useMyPermissions";
import { canAccessTimeTeamPage } from "@/lib/requests/team-requests-access";
import {
  useSessionRequestHolderFlags,
  useSessionRoleAssignments,
  useSessionRoles,
} from "@/store/sessionUserStore";

export default function TimeTeamPage() {
  const router = useRouter();
  const holderFlags = useSessionRequestHolderFlags();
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
        holderFlags,
        assignments,
        roles,
      )
    ) {
      router.replace("/forbidden");
    }
  }, [
    assignments,
    holderFlags,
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
          access={{
            permissions: [],
            isProjectManager: holderFlags.isProjectManager,
            isPoleLead: holderFlags.isPoleLead,
            roles,
            assignments,
          }}
        />
      </Suspense>
    </>
  );
}
