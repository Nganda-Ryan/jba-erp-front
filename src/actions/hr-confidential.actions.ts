"use server";

import { handleApi } from "@/lib/api/handle-api";
import { getHrConfidentialForUser, getHrConfidentialSelf } from "@/services/hr/confidential.service";
import type { ApiResponse } from "@/types/api-response";
import type { HrConfidentialSelfDto } from "@/services/hr/confidential.service";

export async function getHrConfidentialSelfAction(): Promise<ApiResponse<HrConfidentialSelfDto>> {
  return handleApi(() => getHrConfidentialSelf());
}

export async function getHrConfidentialForUserAction(
  userId: string,
): Promise<ApiResponse<HrConfidentialSelfDto>> {
  return handleApi(() => getHrConfidentialForUser(userId));
}