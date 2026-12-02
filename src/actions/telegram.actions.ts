"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  deleteTelegramLink,
  getTelegramStatus,
  postTelegramLinkToken,
} from "@/services/telegram/telegram.service";
import type { ApiResponse } from "@/types/api-response";
import type { TelegramLinkStatusDto, TelegramLinkTokenDto } from "@/services/telegram/telegram.service";

export async function getTelegramStatusAction(): Promise<ApiResponse<TelegramLinkStatusDto>> {
  return handleApi(() => getTelegramStatus());
}

export async function createTelegramLinkTokenAction(): Promise<ApiResponse<TelegramLinkTokenDto>> {
  return handleApi(() => postTelegramLinkToken());
}

export async function unlinkTelegramAction(): Promise<ApiResponse<TelegramLinkStatusDto>> {
  return handleApi(() => deleteTelegramLink());
}