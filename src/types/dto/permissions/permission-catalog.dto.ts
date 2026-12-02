export type PermissionCatalogItemDto = {
  code: string;
  domain: string;
  isSalaryRestricted: boolean;
};

export type PermissionCatalogModuleDto = {
  module: string;
  permissions: PermissionCatalogItemDto[];
};

export type PermissionCatalogResponseDto = {
  items: PermissionCatalogItemDto[];
  domains: string[];
  modules?: PermissionCatalogModuleDto[];
};