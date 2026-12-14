"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { QueryTabNavSkeleton } from "@/components/common/QueryTabNav";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyPermissions } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import {
  hasAnyEffectivePermission,
  hasEffectivePermission,
  type EffectivePermissionLike,
} from "@/lib/permissions/effective-permission";

export const EMPTY_EFFECTIVE_PERMISSIONS: EffectivePermissionLike[] = [];

export function CatalogPageFallback() {
  return (
    <div className="space-y-3" role="status" aria-label={t("layout.loading")}>
      <QueryTabNavSkeleton tabCount={3} />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

type CatalogReadGateProps = {
  code?: string;
  anyOf?: readonly string[];
  children: ReactNode;
};

/**
 * Renders children immediately. Redirects to `/forbidden` once the shared
 * permissions query resolves without the required catalogue code.
 * Mutations stay enforced in server actions.
 */
export function CatalogReadGate({ code, anyOf, children }: CatalogReadGateProps) {
  const query = useMyPermissions();
  const router = useRouter();

  useEffect(() => {
    if (query.isPending || query.isError || !query.data || query.data.error || !query.data.data) {
      return;
    }
    const permissions = query.data.data.permissions;
    const allowed = anyOf
      ? hasAnyEffectivePermission(permissions, anyOf)
      : code
        ? hasEffectivePermission(permissions, code)
        : true;
    if (!allowed) router.replace("/forbidden");
  }, [anyOf, code, query.data, query.isError, query.isPending, router]);

  return children;
}

export function ReplaceHref({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(href);
  }, [href, router]);
  return null;
}
