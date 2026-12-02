"use client";

import CompactContentLayout from "@/components/cards/CompactContentLayout";
import ContentLayout from "@/components/cards/ContentLayout";
import { Badge } from "@/components/ui/badge";
import { roleLabel } from "@/lib/rbac/roles";
import { MeHrConfidentialCard } from "@/components/features/me/MeHrConfidentialCard";
import { MeTelegramCard } from "@/components/features/me/MeTelegramCard";
import { useSessionUser } from "@/store/sessionUserStore";

export function MeClient() {
  const data = useSessionUser();

  if (!data) {
    return (
      <p className="text-sm text-destructive" role="alert">
        Profil indisponible.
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
            <dt className="text-muted-foreground">Fuseau</dt>
            <dd>{data.timezone ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Pôle</dt>
            <dd>{data.org.poleId ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Lead (N+1)</dt>
            <dd>{data.org.leadUserId ?? "-"}</dd>
          </div>
        </dl>
      </CompactContentLayout>
      <MeHrConfidentialCard />
      <MeTelegramCard />
    </div>
  );
}
