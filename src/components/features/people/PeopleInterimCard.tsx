"use client";

import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Button } from "@/components/ui/button";
import { useCanAccess } from "@/hooks/useCan";
import { useRoleDelegationList } from "@/hooks/useRoleDelegations";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export function PeopleInterimCard({
  fromUserId,
  onDesignate,
}: {
  fromUserId: string;
  onDesignate?: () => void;
}) {
  const access = useCanAccess(CATALOG_PERMISSION.roleDelegationsRead, fromUserId);
  const list = useRoleDelegationList(
    { fromUserId, active: true },
    access.loaded && access.allowed && fromUserId.length > 0,
  );
  const items = list.data?.error ? [] : list.data?.data ?? [];

  if (!access.loaded || !access.allowed) return null;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-medium">{t("people.interim.title")}</h2>
        {onDesignate ? (
          <Button type="button" size="sm" onClick={onDesignate}>
            {t("people.interim.designate")}
          </Button>
        ) : null}
      </div>
      {items.length === 0 ? (
        <EmptyStatePanel message={t("people.interim.empty")} />
      ) : (
        <ul className="space-y-2 text-sm">
          {items.map((item) => (
            <li key={item.id} className="rounded-lg border border-border bg-card p-3">
              {item.toUserFullName ? (
                <UserChip user={{ fullName: item.toUserFullName }} variant="name" />
              ) : (
                <span className="text-muted-foreground">
                  {t("people.userChip.unavailable")}
                </span>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                {item.startAt.slice(0, 10)} → {item.endAt.slice(0, 10)}
                {item.reason ? ` · ${item.reason}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
