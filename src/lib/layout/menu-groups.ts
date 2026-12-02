import type { MenuItem } from "@/config/menus/types";

export const MENU_GROUP_ORDER = [
  "Aujourd’hui",
  "Temps",
  "Projets",
  "Finance",
  "Équipe",
  "Réglages",
] as const;

export type MenuGroupId = (typeof MENU_GROUP_ORDER)[number];

export type MenuGroup = {
  id: string;
  items: MenuItem[];
};

export function groupMenuItems(items: readonly MenuItem[]): MenuGroup[] {
  const buckets = new Map<string, MenuItem[]>();
  for (const item of items) {
    const id = item.group ?? "Autres";
    const list = buckets.get(id);
    if (list) list.push(item);
    else buckets.set(id, [item]);
  }

  const ordered: MenuGroup[] = [];
  for (const id of MENU_GROUP_ORDER) {
    const groupItems = buckets.get(id);
    if (groupItems?.length) ordered.push({ id, items: groupItems });
    buckets.delete(id);
  }
  for (const [id, groupItems] of buckets) {
    ordered.push({ id, items: groupItems });
  }
  return ordered;
}

export function flattenMenuItems(items: readonly MenuItem[]): MenuItem[] {
  const out: MenuItem[] = [];
  for (const item of items) {
    out.push(item);
    if (item.children?.length) out.push(...flattenMenuItems(item.children));
  }
  return out;
}

export function isMenuItemActive(
  pathname: string,
  item: MenuItem,
  allHrefs: readonly string[] = [],
): boolean {
  if (item.children?.length) {
    return item.children.some((child) =>
      isLeafActive(pathname, child.href, allHrefs),
    );
  }
  return isLeafActive(pathname, item.href, allHrefs);
}

export function isLeafActive(
  pathname: string,
  href: string,
  allHrefs: readonly string[] = [],
): boolean {
  const path = href.split("?")[0] ?? href;
  if (pathname === path) return true;
  if (!pathname.startsWith(`${path}/`)) return false;
  const hasMoreSpecific = allHrefs.some((candidate) => {
    const other = candidate.split("?")[0] ?? candidate;
    if (other === path || !other.startsWith(`${path}/`)) return false;
    return pathname === other || pathname.startsWith(`${other}/`);
  });
  return !hasMoreSpecific;
}

export function resolvePageTitle(
  pathname: string,
  items: readonly MenuItem[],
  fallback = "JBA Digital",
): string {
  const leaves = flattenMenuItems(items);
  const allHrefs = leaves.map((item) => item.href);
  const match = leaves
    .filter((item) => isLeafActive(pathname, item.href, allHrefs))
    .sort((a, b) => b.href.length - a.href.length)[0];
  return match?.label ?? fallback;
}

export const MOBILE_TAB_HREFS = [
  "/dashboard",
  "/time/me",
  "/projects",
] as const;

export function isMobileOverflowPath(pathname: string): boolean {
  return !MOBILE_TAB_HREFS.some((href) => isLeafActive(pathname, href));
}
