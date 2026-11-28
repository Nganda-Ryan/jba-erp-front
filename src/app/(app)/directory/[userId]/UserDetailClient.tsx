"use client";

import ContentLayout from "@/components/cards/ContentLayout";
import CompactContentLayout from "@/components/cards/CompactContentLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { roleLabel } from "@/lib/rbac/roles";

export function UserDetailClient({ userId }: { userId: string }) {
  const { data, isPending } = useUser(userId);
  const user = data?.error ? null : data?.data;

  if (isPending) return <Skeleton className="h-48 w-full" />;
  if (!user) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {data?.error
          ? getApiErrorMessage(data, t("errors.users.profile"))
          : t("errors.users.profile")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <ContentLayout title={user.fullName} description={user.email}>
        <div className="flex flex-wrap gap-1.5">
          {user.roles.map((role) => (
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
            <dd>{user.isActive ? "Actif" : "Inactif"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Pôle</dt>
            <dd>{user.org.poleId ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">N+1</dt>
            <dd>{user.org.leadUserId ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Manager ops</dt>
            <dd>{user.org.pmUserId ?? "-"}</dd>
          </div>
        </dl>
      </CompactContentLayout>
    </div>
  );
}
