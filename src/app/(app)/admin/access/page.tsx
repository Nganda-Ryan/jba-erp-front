import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";
import { AdminAccessClient } from "@/components/features/admin/access/AdminAccessClient";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminAccessPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Accès"
        showTrail={false}
        pageDescription="Consultez les accès et les règles qui déterminent quand une action est autorisée."
      />
      <RouteAccessBoundary access="adminAccess">
        <Suspense
          fallback={
            <div className="space-y-3" role="status" aria-label="Chargement">
              <Skeleton className="h-9 w-64" />
              <Skeleton className="h-48 w-full" />
            </div>
          }
        >
          <AdminAccessClient />
        </Suspense>
      </RouteAccessBoundary>
    </>
  );
}
