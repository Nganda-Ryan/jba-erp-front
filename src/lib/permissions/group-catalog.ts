import type {
  PermissionCatalogItemDto,
  PermissionCatalogModuleDto,
} from "@/types/dto/permissions/permission-catalog.dto";

export type PermissionDomainGroup = {
  domain: string;
  items: PermissionCatalogItemDto[];
};

/** Group catalogue rows using API `modules` when present, else legacy `domains`. */
export function groupPermissionCatalogModules(
  modules: PermissionCatalogModuleDto[] | undefined,
  items: PermissionCatalogItemDto[],
  domains: string[],
  search: string,
): PermissionDomainGroup[] {
  if (modules?.length) {
    const q = search.trim().toLowerCase();
    const filteredModules = modules
      .map((entry) => ({
        domain: entry.module,
        items: q
          ? entry.permissions.filter(
              (item) =>
                item.code.toLowerCase().includes(q) ||
                entry.module.toLowerCase().includes(q),
            )
          : entry.permissions,
      }))
      .filter((group) => group.items.length > 0)
      .map((group) => ({
        ...group,
        items: [...group.items].sort((a, b) => a.code.localeCompare(b.code)),
      }));
    return filteredModules;
  }
  return groupPermissionCatalog(items, domains, search);
}

export function groupPermissionCatalog(
  items: PermissionCatalogItemDto[],
  domains: string[],
  search: string,
): PermissionDomainGroup[] {
  const q = search.trim().toLowerCase();
  const filtered = q
    ? items.filter(
        (item) =>
          item.code.toLowerCase().includes(q) ||
          item.domain.toLowerCase().includes(q),
      )
    : items;

  const byDomain = new Map<string, PermissionCatalogItemDto[]>();
  for (const item of filtered) {
    const list = byDomain.get(item.domain) ?? [];
    list.push(item);
    byDomain.set(item.domain, list);
  }

  const order = domains.length
    ? domains
    : [...byDomain.keys()].sort((a, b) => a.localeCompare(b));

  return order
    .map((domain) => ({
      domain,
      items: (byDomain.get(domain) ?? []).sort((a, b) =>
        a.code.localeCompare(b.code),
      ),
    }))
    .filter((group) => group.items.length > 0);
}