import "server-only";

import { Suspense, type ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";
import type { RouteAccessKey } from "@/lib/rbac/route-access";
import type { RoleMatcher } from "@/lib/rbac/access";

type RouteAccessBoundaryProps = {
  access: RouteAccessKey | readonly RoleMatcher[];
  children: ReactNode;
};

export function RouteAccessBoundary({
  access,
  children,
}: RouteAccessBoundaryProps) {
  return (
    <Suspense fallback={<RouteAccessFallback />}>
      <RouteAccessContent access={access}>{children}</RouteAccessContent>
    </Suspense>
  );
}

export function RouteAccessFallback() {
  return (
    <div className="space-y-3" role="status" aria-label="Chargement">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-28 w-full" />
    </div>
  );
}

async function RouteAccessContent({
  access,
  children,
}: RouteAccessBoundaryProps) {
  await requireRouteAccess(access);
  return children;
}
