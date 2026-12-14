"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";

import { CatalogPageFallback } from "@/components/auth/CatalogReadGate";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { TimeTeamClient } from "@/components/features/time/TimeTeamClient";
import { useMyPermissions } from "@/hooks/useMyPermissions";
import { canAccessTimeTeamPage } from "@/lib/requests/team-requests-access";
import { useSessionLedUserIds } from "@/store/sessionUserStore";

export default function TimeTeamPage() {
  const router = useRouter();
  const ledUserIds = useSessionLedUserIds();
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
    if (!canAccessTimeTeamPage(permissionsQuery.data.data.permissions, ledUserIds)) {
      router.replace("/forbidden");
    }
  }, [ledUserIds, permissionsQuery.data, permissionsQuery.isError, permissionsQuery.isPending, router]);

  return (
    <>
      <PageBreadcrumb
        pageTitle="Équipe"
        pageDescription="Présence, demandes et timesheets de l’équipe."
      />
      <Suspense fallback={<CatalogPageFallback />}>
        <TimeTeamClient access={{ permissions: [], ledUserIds }} />
      </Suspense>
    </>
  );
}
