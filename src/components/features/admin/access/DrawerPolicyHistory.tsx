"use client";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthzPolicyHistory } from "@/hooks/useAuthzPolicies";
import { t } from "@/i18n/t";

export function DrawerPolicyHistory({
  open,
  policyId,
  policyName,
  onOpenChange,
}: {
  open: boolean;
  policyId: string | null;
  policyName: string;
  onOpenChange: (open: boolean) => void;
}) {
  const id = policyId ?? "";
  const query = useAuthzPolicyHistory(id, open && id.length > 0);
  const entries = query.data?.error ? [] : query.data?.data ?? [];

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-[480px]">
        <DrawerHeader>
          <DrawerTitle>{t("admin.access.history.title")}</DrawerTitle>
          <DrawerDescription>{policyName}</DrawerDescription>
        </DrawerHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-6">
          {query.isPending ? (
            <>
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </>
          ) : entries.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("admin.access.history.empty")}</p>
          ) : (
            <ol className="space-y-3">
              {entries.map((entry) => (
                <li key={`${entry.at}-${entry.summary}`} className="text-sm">
                  <p className="text-xs text-muted-foreground">
                    {entry.at.slice(0, 16).replace("T", " ")} · {entry.actorLabel}
                  </p>
                  <p>{entry.summary}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
