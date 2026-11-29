import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import ContentLayout from "@/components/cards/ContentLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

import { AdminUsersClient } from "./AdminUsersClient";

async function AdminUsersContent() {
  await requireRouteAccess("adminUsers");
  return <AdminUsersClient />;
}

function AdminUsersFallback() {
  return (
    <ContentLayout
      title="Collaborateurs"
      description="Chargement des collaborateurs."
    >
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-9 w-full max-w-sm" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </ContentLayout>
  );
}

export default function AdminUsersPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Utilisateurs"
        pageDescription="Création, consultation et activation. Aligné sur POST/GET/PATCH /api/v1/users."
      />
      <Suspense fallback={<AdminUsersFallback />}>
        <AdminUsersContent />
      </Suspense>
    </>
  );
}
