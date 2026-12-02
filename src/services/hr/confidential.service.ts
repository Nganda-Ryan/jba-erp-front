import "server-only";

import { apiPrivate } from "@/lib/api/client";

export type HrConfidentialSelfDto = {
  userId: string;
  contractType: string;
  hireDate: string;
  hasSalaryOnFile: boolean;
  hasBankIbanOnFile: boolean;
};

export async function getHrConfidentialSelf(): Promise<HrConfidentialSelfDto> {
  const { data } = await apiPrivate.get<HrConfidentialSelfDto>("hr-api/v1/me/confidential");
  return data;
}

export async function getHrConfidentialForUser(userId: string): Promise<HrConfidentialSelfDto> {
  const { data } = await apiPrivate.get<HrConfidentialSelfDto>(
    `hr-api/v1/users/${userId}/confidential`,
  );
  return data;
}