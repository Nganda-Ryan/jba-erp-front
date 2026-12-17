import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  OrgConfigurationCodeDto,
  OrgConfigurationDto,
  PatchOrgConfigurationBodyDto,
} from "@/types/dto/organization/org-configuration.dto";

export async function getOrgConfigurations(): Promise<OrgConfigurationDto[]> {
  const { data } = await apiPrivate.get<OrgConfigurationDto[]>(
    "api/v1/org-configurations",
  );
  return Array.isArray(data) ? data : [];
}

export async function patchOrgConfiguration(
  code: OrgConfigurationCodeDto,
  body: PatchOrgConfigurationBodyDto,
): Promise<OrgConfigurationDto> {
  const { data } = await apiPrivate.patch<OrgConfigurationDto>(
    `api/v1/org-configurations/${code}`,
    body,
  );
  return data;
}