"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  getOnboardingStatusAction,
  putOnboardingObjectivesAction,
} from "@/actions/onboarding.actions";
import { OnboardingDocUploadRow } from "@/components/features/people/OnboardingDocUploadRow";
import { Badge } from "@/components/ui/badge";
import type { OnboardingDocType } from "@/services/hr/onboarding.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useOrgMemberProfile, useOrgMemberProfileUpdate } from "@/hooks/useOrgMemberProfile";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { canPerform } from "@/lib/rbac/allowed-actions";
import { USER_SHEET_ACTION } from "@/lib/people/user-actions";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

const LABELS: Record<string, string> = {
  FICHE_POSTE: "Fiche de poste signée",
  OBJECTIFS_3: "3 objectifs chiffrés",
  REGLEMENT: "Règlement intérieur",
};

type ObjectivesForm = {
  kpi1: string;
  kpi2: string;
  kpi3: string;
  target1: string;
  target2: string;
  target3: string;
};

export function PeopleOnboardingTab({
  user,
}: {
  user: Pick<UserResponseDto, "userId" | "allowedActions">;
}) {
  const queryClient = useQueryClient();
  const canManage = canPerform(USER_SHEET_ACTION.onboardingManage, user.allowedActions ?? []);
  const profileQuery = useOrgMemberProfile(user.userId);
  const updateProfile = useOrgMemberProfileUpdate(user.userId);

  const query = useQuery({
    queryKey: ["onboarding", user.userId],
    queryFn: () => getOnboardingStatusAction(user.userId),
    staleTime: 30_000,
  });

  const { register, handleSubmit } = useForm<ObjectivesForm>({
    defaultValues: {
      kpi1: "",
      kpi2: "",
      kpi3: "",
      target1: "",
      target2: "",
      target3: "",
    },
  });

  const status = query.data?.error ? null : query.data?.data;

  if (query.data?.error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {getApiErrorMessage(query.data, "Impossible de charger l’onboarding.")}
      </p>
    );
  }

  if (!status) return null;

  async function saveObjectives(values: ObjectivesForm) {
    const targets = [
      {
        kpiCode: "KPI_1",
        label: values.kpi1.trim(),
        target: Number(values.target1),
        unit: "%",
      },
      {
        kpiCode: "KPI_2",
        label: values.kpi2.trim(),
        target: Number(values.target2),
        unit: "%",
      },
      {
        kpiCode: "KPI_3",
        label: values.kpi3.trim(),
        target: Number(values.target3),
        unit: "%",
      },
    ];
    const res = await putOnboardingObjectivesAction(user.userId, targets);
    if (res.error) {
      toast.error(getApiErrorMessage(res, "Enregistrement impossible."));
      return;
    }
    toast.success("Objectifs enregistrés.");
    await queryClient.invalidateQueries({ queryKey: ["onboarding", user.userId] });
  }

  async function closeOnboarding() {
    const profile = profileQuery.data?.data;
    if (!profile) {
      toast.error("Profil organisationnel requis avant clôture.");
      return;
    }
    const now = new Date().toISOString();
    const res = await updateProfile.mutateAsync({
      poleId: profile.poleId,
      leadUserId: profile.leadUserId,
      scheduleProfileId: profile.scheduleProfileId,
      remoteSuspendedUntil: profile.remoteSuspendedUntil,
      onboardingCompletedAt: now,
    });
    if (res.error) {
      toast.error(getApiErrorMessage(res, "Clôture impossible."));
      return;
    }
    toast.success("Onboarding clôturé.");
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Parcours d’intégration</h2>
          <Badge variant={status.isComplete ? "default" : "secondary"}>
            {status.isComplete ? "Complet" : "En cours"}
          </Badge>
        </div>
        <ul className="space-y-3 text-sm">
          {status.documents.map((doc) => {
            const uploadable =
              canManage &&
              (doc.docType === "FICHE_POSTE" || doc.docType === "REGLEMENT");
            if (uploadable) {
              return (
                <OnboardingDocUploadRow
                  key={doc.docType}
                  userId={user.userId}
                  docType={doc.docType as OnboardingDocType}
                  label={LABELS[doc.docType] ?? doc.docType}
                  signed={Boolean(doc.signedAt)}
                  onUploaded={() =>
                    void queryClient.invalidateQueries({
                      queryKey: ["onboarding", user.userId],
                    })
                  }
                />
              );
            }
            return (
              <li key={doc.docType} className="flex items-center justify-between gap-2">
                <span>{LABELS[doc.docType] ?? doc.docType}</span>
                <span className="text-muted-foreground">
                  {doc.signedAt ? "Signé" : "En attente"}
                </span>
              </li>
            );
          })}
        </ul>
        {canManage && status.isComplete ? (
          <Button type="button" className="mt-4" variant="secondary" onClick={() => void closeOnboarding()}>
            Clôturer l’onboarding
          </Button>
        ) : null}
      </div>

      {canManage ? (
        <form
          className="rounded-xl border border-border bg-card p-4"
          onSubmit={handleSubmit(saveObjectives)}
        >
          <h3 className="text-sm font-semibold">3 objectifs chiffrés</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Les objectifs complètent la ligne « 3 objectifs chiffrés » de la checklist.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {([1, 2, 3] as const).map((i) => (
              <div key={i} className="space-y-2">
                <Label htmlFor={`kpi${i}`}>Objectif {i}</Label>
                <Input id={`kpi${i}`} {...register(`kpi${i}`, { required: true })} />
                <Label htmlFor={`target${i}`}>Cible (%)</Label>
                <Input
                  id={`target${i}`}
                  type="number"
                  step="0.1"
                  {...register(`target${i}`, { required: true })}
                />
              </div>
            ))}
          </div>
          <Button type="submit" className="mt-4">
            Enregistrer les objectifs
          </Button>
        </form>
      ) : null}
    </div>
  );
}