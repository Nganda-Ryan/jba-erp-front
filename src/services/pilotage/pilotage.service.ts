import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  PilotageDashboardDto,
  PilotageDashboardQueryDto,
} from "@/types/dto/pilotage/pilotage-dashboard.dto";

export async function getPilotageDashboard(
  query: PilotageDashboardQueryDto = {},
): Promise<PilotageDashboardDto> {
  const { data } = await apiPrivate.get<PilotageDashboardDto>(
    "api/v1/pilotage/dashboard",
    { params: query.month ? { month: query.month } : undefined },
  );
  return data;
}