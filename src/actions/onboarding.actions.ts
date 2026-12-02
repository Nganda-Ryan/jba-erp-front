"use server";

import { handleApi } from "@/lib/api/handle-api";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import {
  getOnboardingStatus,
  putOnboardingObjectives,
  uploadOnboardingDocument,
  type OnboardingDocType,
  type OnboardingKpiTarget,
} from "@/services/hr/onboarding.service";
import type { ApiResponse } from "@/types/api-response";
import type { OnboardingStatusDto } from "@/services/hr/onboarding.service";

export async function getOnboardingStatusAction(
  userId: string,
): Promise<ApiResponse<OnboardingStatusDto>> {
  return handleApi(() => getOnboardingStatus(userId));
}

export async function putOnboardingObjectivesAction(
  userId: string,
  targets: OnboardingKpiTarget[],
): Promise<ApiResponse<OnboardingStatusDto>> {
  return handleApi(() => putOnboardingObjectives(userId, targets));
}

export async function uploadOnboardingDocumentAction(
  userId: string,
  docType: OnboardingDocType,
  formData: FormData,
): Promise<ApiResponse<OnboardingStatusDto>> {
  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return {
      error: true,
      code: ErrorCode.VALIDATION_ERROR,
      detail: "Fichier requis.",
      data: null,
    };
  }
  const blob = file as Blob;
  const name =
    "name" in file && typeof (file as File).name === "string"
      ? (file as File).name
      : `${docType.toLowerCase()}.pdf`;
  return handleApi(() => uploadOnboardingDocument(userId, docType, blob, name));
}