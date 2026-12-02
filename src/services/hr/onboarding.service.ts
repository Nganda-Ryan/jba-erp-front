import "server-only";

import { apiPrivate } from "@/lib/api/client";

export type OnboardingDocType = "FICHE_POSTE" | "REGLEMENT";

export type OnboardingStatusDto = {
  userId: string;
  documents: Array<{
    docType: string;
    r2Key: string | null;
    signedAt: string | null;
    kpiTargets: unknown;
  }>;
  isComplete: boolean;
};

export type OnboardingKpiTarget = {
  kpiCode: string;
  label: string;
  target: number;
  unit: string;
};

export async function getOnboardingStatus(userId: string): Promise<OnboardingStatusDto> {
  const { data } = await apiPrivate.get<OnboardingStatusDto>(
    `hr-api/v1/users/${userId}/onboarding`,
  );
  return data;
}

export async function putOnboardingObjectives(
  userId: string,
  targets: OnboardingKpiTarget[],
): Promise<OnboardingStatusDto> {
  const { data } = await apiPrivate.put<OnboardingStatusDto>(
    `hr-api/v1/users/${userId}/onboarding/objectives`,
    { targets },
  );
  return data;
}

export async function uploadOnboardingDocument(
  userId: string,
  docType: OnboardingDocType,
  file: Blob,
  filename: string,
): Promise<OnboardingStatusDto> {
  const form = new FormData();
  form.append("file", file, filename);
  const { data } = await apiPrivate.post<OnboardingStatusDto>(
    `hr-api/v1/users/${userId}/onboarding/${docType}/upload`,
    form,
  );
  return data;
}