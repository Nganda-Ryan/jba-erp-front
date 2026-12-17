"use server";

import { handleApi } from "@/lib/api/handle-api";
import { getPilotageDashboard } from "@/services/pilotage/pilotage.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  PilotageDashboardDto,
  PilotageDashboardQueryDto,
} from "@/types/dto/pilotage/pilotage-dashboard.dto";

export async function getPilotageDashboardAction(
  query: PilotageDashboardQueryDto = {},
): Promise<ApiResponse<PilotageDashboardDto>> {
  return handleApi(() => getPilotageDashboard(query));
}