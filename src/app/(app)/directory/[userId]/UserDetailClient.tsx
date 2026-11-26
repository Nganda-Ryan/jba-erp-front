"use client";

import ContentLayout from "@/components/cards/ContentLayout";
import CompactContentLayout from "@/components/cards/CompactContentLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@/hooks/useUsers";
import { roleLabel } from "@/lib/rbac/roles";

export function UserDetailClient({ userId }: { userId: string }) {
  const { data, isPending, error } = useUser(userId);

  if (isPending) return <Skeleton className="h-48 w-full" />;
  if (error || !data) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {error?.message ?? "Fiche indisponible."}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <ContentLayout title={data.fullName} description={data.email}>
        <div className="flex flex-wrap gap-1.5">
          {data.roles.map((role) => (
            <Badge key={role} variant="secondary">
              {roleLabel(role)}
            </Badge>
          ))}
        </div>
      </ContentLayout>
      <CompactContentLayout title="Rattachement">
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Statut</dt>
            <dd>{data.isActive ? "Actif" : "Inactif"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Pôle</dt>
            <dd>{data.org.poleId ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">N+1</dt>
            <dd>{data.org.leadUserId ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Manager ops</dt>
            <dd>{data.org.pmUserId ?? "-"}</dd>
          </div>
        </dl>
      </CompactContentLayout>
    </div>
  );
}
