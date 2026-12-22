import "server-only";

import { apiIdentityHeaders, apiPrivate, publicClient } from "@/lib/api/client";
import type { MeResponseDto } from "@/types/dto/users/users.dto";

export async function login(credentials: {
  email: string;
  password: string;
}): Promise<MeResponseDto> {
  const { data } = await publicClient.post<MeResponseDto>("api/v1/auth/login", {
    email: credentials.email.trim().toLowerCase(),
    password: credentials.password,
  });
  return data;
}

export async function getMeWithEmail(email: string): Promise<MeResponseDto> {
  const { data } = await publicClient.get<MeResponseDto>("api/v1/me", {
    headers: apiIdentityHeaders(email),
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
  login,
};
