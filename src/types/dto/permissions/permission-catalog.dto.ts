export type PermissionCatalogItemDto = {
  code: string;
  domain: string;
  isSalaryRestricted: boolean;
};

export type PermissionCatalogResponseDto = {
  items: PermissionCatalogItemDto[];
  domains: string[];
};