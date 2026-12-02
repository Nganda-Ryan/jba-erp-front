import "server-only";

import { apiPrivate } from "@/lib/api/client";

export type TelegramLinkStatusDto = {
  linked: boolean;
  telegramLinkedAt: string | null;
  telegramUsername: string | null;
};

export type TelegramLinkTokenDto = {
  token: string;
  expiresAt: string;
};

export async function getTelegramStatus(): Promise<TelegramLinkStatusDto> {
  const { data } = await apiPrivate.get<TelegramLinkStatusDto>("api/v1/users/me/telegram");
  return data;
}

export async function postTelegramLinkToken(): Promise<TelegramLinkTokenDto> {
  const { data } = await apiPrivate.post<TelegramLinkTokenDto>(
    "api/v1/users/me/telegram/link-token",
  );
  return data;
}

export async function deleteTelegramLink(): Promise<TelegramLinkStatusDto> {
  const { data } = await apiPrivate.delete<TelegramLinkStatusDto>("api/v1/users/me/telegram");
  return data;
}