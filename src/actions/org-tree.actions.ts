"use server";

import { handleApi } from "@/lib/api/handle-api";
import { getOrgTree } from "@/services/organization/org-tree.service";
import type { ApiResponse } from "@/types/api-response";
import type { OrgTreeDto } from "@/types/dto/organization/org-tree.dto";

export async function findOrgTreeAction(): Promise<ApiResponse<OrgTreeDto>> {
  return handleApi(() => getOrgTree());
}