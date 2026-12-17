/** Mirrors `@jba/shared-contracts` `org_configurations` rows. */
export const ORG_CONFIGURATION_CODE_REMOTE_MAX_DAYS_PER_WEEK =
  "REMOTE_MAX_DAYS_PER_WEEK" as const;

export type OrgConfigurationCodeDto =
  typeof ORG_CONFIGURATION_CODE_REMOTE_MAX_DAYS_PER_WEEK;

export type OrgConfigurationDto = {
  code: OrgConfigurationCodeDto;
  sortOrder: number;
  label: string;
  valueInt: number | null;
  valueJson: unknown | null;
  createdAt: string;
  updatedAt: string;
};

export type PatchOrgConfigurationBodyDto = {
  valueInt?: number;
  valueJson?: unknown;
};