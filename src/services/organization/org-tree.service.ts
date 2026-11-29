import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type { OrgTreeDto } from "@/types/dto/organization/org-tree.dto";

export async function getOrgTree(): Promise<OrgTreeDto> {
  const { data } = await apiPrivate.get<OrgTreeDto>("api/v1/org/tree");
  return data;
}