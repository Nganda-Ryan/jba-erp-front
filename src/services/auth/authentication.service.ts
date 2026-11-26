import "server-only";

import { apiPrivate, publicClient } from "@/lib/api/client";
import type { MeResponseDto } from "@/types/dto/users/users.dto";

export async function getMeWithEmail(email: string): Promise<MeResponseDto> {
  const { data } = await publicClient.get<MeResponseDto>("api/v1/me", {
    headers: { "x-user-email": email.trim().toLowerCase() },
  });
  return data;
}

export async function getMe(): Promise<MeResponseDto> {
  const { data } = await apiPrivate.get<MeResponseDto>("api/v1/me");
  return data;
}

export const authenticationService = {
  getMe,
  getMeWithEmail,
};
