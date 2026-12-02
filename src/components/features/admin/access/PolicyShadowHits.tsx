"use client";

import { useAuthzShadowHits } from "@/hooks/useAuthzPolicies";
import { t } from "@/i18n/t";
import { Skeleton } from "@/components/ui/skeleton";

export function PolicyShadowHits({
  policyId,
  enabled,
}: {
  policyId: string;
  enabled: boolean;
}) {
  const query = useAuthzShadowHits(policyId, enabled);
  const data = query.data?.error ? null : query.data?.data;

  if (!enabled) return null;
  if (query.isPending) {
    return <Skeleton className="h-16 w-full" />;
  }
  if (!data || data.count === 0) {
    return (
      <p className="text-xs text-muted-foreground">{t("admin.access.shadow.empty")}</p>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium">
        {t("admin.access.shadow.count", undefined, { count: String(data.count) })}
      </p>
      <ul className="space-y-1">
        {data.examples.map((example) => (
          <li key={`${example.at}-${example.actorLabel}`} className="text-xs text-muted-foreground">
            {example.at.slice(0, 10)} · {example.actorLabel} · {example.resourceLabel}
          </li>
        ))}
      </ul>
    </div>
  );
}
