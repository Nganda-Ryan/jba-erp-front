import { getPermissionCopy, type PermissionLocale } from "@/lib/permissions/permission-copy";
import { permissionModuleLabel } from "@/lib/permissions/module-labels";
import type {
  PermissionCatalogItemDto,
  PermissionCatalogModuleDto,
} from "@/types/dto/permissions/permission-catalog.dto";

export type PermissionDomainGroup = {
  domain: string;
  items: PermissionCatalogItemDto[];
};

function matchesPermissionSearch(
  item: PermissionCatalogItemDto,
  module: string,
  q: string,
  locale: PermissionLocale,
): boolean {
  if (!q) return true;
  const copy = getPermissionCopy(item.code, locale);
  const moduleLabel = permissionModuleLabel(module, locale);
  const haystack = [
    item.code,
    module,
    item.domain,
    moduleLabel,
    copy.label,
    copy.description,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

/** Group catalogue rows using API `modules` when present, else legacy `domains`. */
export function groupPermissionCatalogModules(
  modules: PermissionCatalogModuleDto[] | undefined,
  items: PermissionCatalogItemDto[],
  domains: string[],
  search: string,
  locale: PermissionLocale = "fr",
): PermissionDomainGroup[] {
  if (modules?.length) {
    const q = search.trim().toLowerCase();
    const filteredModules = modules
      .map((entry) => ({
        domain: entry.module,
        items: entry.permissions.filter((item) =>
          matchesPermissionSearch(item, entry.module, q, locale),
        ),
      }))
      .filter((group) => group.items.length > 0)
      .map((group) => ({
        ...group,
        items: [...group.items].sort((a, b) => a.code.localeCompare(b.code)),
      }));
    return filteredModules;
  }
  return groupPermissionCatalog(items, domains, search, locale);
}

export function groupPermissionCatalog(
  items: PermissionCatalogItemDto[],
  domains: string[],
  search: string,
  locale: PermissionLocale = "fr",
): PermissionDomainGroup[] {
  const q = search.trim().toLowerCase();
  const filtered = items.filter((item) =>
    matchesPermissionSearch(item, item.domain, q, locale),
  );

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
