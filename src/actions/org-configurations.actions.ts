"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  getOrgConfigurations,
  patchOrgConfiguration,
} from "@/services/organization/org-configurations.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  OrgConfigurationCodeDto,
  OrgConfigurationDto,
  PatchOrgConfigurationBodyDto,
} from "@/types/dto/organization/org-configuration.dto";

export async function findAllOrgConfigurationsAction(): Promise<
  ApiResponse<OrgConfigurationDto[]>
> {
  return handleApi(() => getOrgConfigurations());
}

export async function updateOrgConfigurationAction(
  code: OrgConfigurationCodeDto,
  body: PatchOrgConfigurationBodyDto,
): Promise<ApiResponse<OrgConfigurationDto>> {
  return handleApi(() => patchOrgConfiguration(code, body));
}