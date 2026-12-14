"use client";

import { useQuery } from "@tanstack/react-query";

import { getHrConfidentialForUserAction } from "@/actions/hr-confidential.actions";
import ContentLayout from "@/components/cards/ContentLayout";
import { getApiErrorMessage } from "@/lib/api/api-error-message";

export function PeopleHrConfidentialCard({ userId }: { userId: string }) {
  const query = useQuery({
    queryKey: ["hr", "confidential", userId],
    queryFn: () => getHrConfidentialForUserAction(userId),
    staleTime: 60_000,
  });

  const record = query.data?.error ? null : query.data?.data;

  if (query.data?.error) {
    const code = query.data.code;
    if (code === "PERM_1201" || code === "RESOURCE_FORBIDDEN") return null;
    return (
      <p className="text-sm text-destructive" role="alert">
        {getApiErrorMessage(query.data, "Dossier RH indisponible.")}
      </p>
    );
  }

  if (!record) return null;

  return (
    <ContentLayout title="Dossier RH" description="Métadonnées contractuelles (sans montants en clair).">
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Type de contrat</dt>
          <dd>{record.contractType}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Date d’entrée</dt>
          <dd>{record.hireDate}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Fiche salaire</dt>
          <dd>{record.hasSalaryOnFile ? "Enregistrée" : "Non renseignée"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">IBAN</dt>
          <dd>{record.hasBankIbanOnFile ? "Enregistré" : "Non renseigné"}</dd>
        </div>
      </dl>
    </ContentLayout>
  );
}