"use client";

import { useIconHover } from "@animateicons/react";
import {
  ChevronDownIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
} from "@animateicons/react/lucide";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

import { buildAppMenuConfig } from "@/config/menus/app-menu.config";
import type { MenuItem } from "@/config/menus/types";
import { useSidebar } from "@/context/SidebarContext";
import {
  flattenMenuItems,
  groupMenuItems,
  isLeafActive,
  isMenuItemActive,
} from "@/lib/layout/menu-groups";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { useMyPermissions } from "@/hooks/useMyPermissions";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import { filterMenuByRoles } from "@/lib/rbac/filter-menu-by-roles";
import { cn } from "@/lib/utils";
import {
  useSessionRequestHolderFlags,
  useSessionRoleAssignments,
  useSessionRoles,
} from "@/store/sessionUserStore";

const EMPTY_PERMISSIONS: EffectivePermissionLike[] = [];

function NavLink({
  item,
  collapsed,
  active,
  onNavigate,
}: {
  item: MenuItem;
  collapsed: boolean;
  active: boolean;
  onNavigate: () => void;
}) {
  const Icon = item.icon;
  const { ref, triggerProps } = useIconHover();

  return (
    <Link
      href={item.href}
      {...triggerProps}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={item.label}
      title={collapsed ? item.label : undefined}
      className={cn(
        "relative flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm leading-none transition-colors duration-150 motion-reduce:transition-none",
        "focus-visible:ring-2 focus-visible:ring-jba-orange focus-visible:ring-offset-2 focus-visible:ring-offset-jba-charcoal focus-visible:outline-none",
        collapsed && "lg:justify-center lg:px-0",
        active
          ? "bg-sidebar-accent text-white"
          : "text-white/80 hover:bg-white/10 hover:text-white",
      )}
    >
      {active ? (
        <span
          className="absolute inset-y-1 left-0 w-[3px] rounded-full bg-jba-orange"
          aria-hidden
        />
      ) : null}
      {Icon ? (
        <Icon
          ref={ref}
          size={18}
          className="shrink-0"
          aria-hidden
        />
      ) : null}
      <span className={cn("truncate", collapsed && "lg:hidden")}>{item.label}</span>
    </Link>
  );
}

function ChildLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  icon?: MenuItem["icon"];
  active: boolean;
  onNavigate: () => void;
}) {
  const { ref, triggerProps } = useIconHover();

  return (
    <Link
      href={href}
      {...triggerProps}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-8 items-center gap-2 rounded-md px-2.5 text-sm leading-none",
        "focus-visible:ring-2 focus-visible:ring-jba-orange focus-visible:outline-none",
        active
          ? "bg-sidebar-accent text-white"
          : "text-white/70 hover:bg-white/10 hover:text-white",
      )}
    >
      {Icon ? <Icon ref={ref} size={16} className="shrink-0" aria-hidden /> : null}
      <span className="truncate">{label}</span>
    </Link>
  );
}

export default function AppSidebar() {
  const pathname = usePathname();
  const roles = useSessionRoles();
  const roleAssignments = useSessionRoleAssignments();
  const holderFlags = useSessionRequestHolderFlags();
  const sidebarReady = useIsHydrated();

  const permissionsQuery = useMyPermissions();
  const permissions = useMemo(() => {
    if (!sidebarReady || !permissionsQuery.isFetched) return EMPTY_PERMISSIONS;
    if (permissionsQuery.data?.error) return EMPTY_PERMISSIONS;
    return permissionsQuery.data?.data?.permissions ?? EMPTY_PERMISSIONS;
  }, [permissionsQuery.data, permissionsQuery.isFetched, sidebarReady]);
  const permissionCodes = useMemo(
    () => permissions.map((item) => item.code),
    [permissions],
  );
  const { isExpanded, isMobileOpen, toggleSidebar, closeMobileSidebar } =
    useSidebar();
  const items = useMemo(
    () =>
      filterMenuByRoles(buildAppMenuConfig(), roles, roleAssignments, {
        permissionCodes,
        permissions,
        isProjectManager: holderFlags.isProjectManager,
        isPoleLead: holderFlags.isPoleLead,
      }),
    [holderFlags, permissionCodes, permissions, roleAssignments, roles],
  );
  const groups = useMemo(() => groupMenuItems(items), [items]);
  const leafHrefs = useMemo(
    () => flattenMenuItems(items).map((item) => item.href),
    [items],
  );
  const collapsed = !isExpanded;
  const [closedSnapshot, setClosedSnapshot] = useState<{
    routeKey: string;
    hrefs: Set<string>;
  }>(() => ({ routeKey: "", hrefs: new Set() }));
  const [extraOpenParents, setExtraOpenParents] = useState(() => new Set<string>());

  const activeParentHrefs = useMemo(
    () =>
      items
        .filter(
          (item) =>
            item.children?.length && isMenuItemActive(pathname, item, leafHrefs),
        )
        .map((item) => item.href),
    [items, leafHrefs, pathname],
  );

  const activeParentKey = useMemo(
    () => activeParentHrefs.slice().sort().join("\0"),
    [activeParentHrefs],
  );

  const closedParents = useMemo(() => {
    if (closedSnapshot.routeKey !== activeParentKey) return new Set<string>();
    return closedSnapshot.hrefs;
  }, [activeParentKey, closedSnapshot]);

  const openParentHrefs = useMemo(() => {
    const open = new Set(extraOpenParents);
    for (const href of activeParentHrefs) {
      if (!closedParents.has(href)) open.add(href);
    }
    return open;
  }, [activeParentHrefs, closedParents, extraOpenParents]);

  function toggleParentOpen(href: string) {
    if (openParentHrefs.has(href)) {
      if (activeParentHrefs.includes(href)) {
        setClosedSnapshot({
          routeKey: activeParentKey,
          hrefs: new Set(closedParents).add(href),
        });
      }
      setExtraOpenParents((prev) => {
        if (!prev.has(href)) return prev;
        const next = new Set(prev);
        next.delete(href);
        return next;
      });
      return;
    }
    if (closedParents.has(href)) {
      setClosedSnapshot({
        routeKey: activeParentKey,
        hrefs: new Set([...closedParents].filter((item) => item !== href)),
      });
    }
    setExtraOpenParents((prev) => new Set(prev).add(href));
  }

  return (
    <aside
      id="app-sidebar"
      className={cn(
        "fixed top-0 left-0 z-50 flex w-[240px] flex-col overflow-hidden bg-sidebar text-sidebar-foreground transition-[width,transform] duration-200 ease-out motion-reduce:transition-none",
        "bottom-16 lg:bottom-0",
        collapsed && "lg:w-16",
        isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
      )}
    >
      <div
        className={cn(
          "flex min-h-14 items-center gap-2 border-b border-white/10 px-3 py-3",
          collapsed && "lg:justify-center lg:px-1",
        )}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-accent text-[11px] font-bold text-white ring-2 ring-jba-orange">
          JBA
        </span>
        <span className={cn("min-w-0", collapsed && "lg:hidden")}>
          <span className="block text-sm font-semibold tracking-wide">Digital</span>
          <span className="block text-xs text-white/60">Portail</span>
        </span>
      </div>

      <nav
        aria-label="Modules"
        className="scrollbar-sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pt-8 pb-3"
      >
        {groups.map((group) => (
          <div key={group.id} className="mb-2">
            <p
              className={cn(
                "px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white/50 uppercase",
                collapsed && "lg:sr-only",
              )}
            >
              {group.id}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  sidebarReady && isMenuItemActive(pathname, item, leafHrefs);
                const hasChildren = Boolean(item.children?.length);
                const childrenOpen = openParentHrefs.has(item.href);

                return (
                  <li key={item.href}>
                    <div className="flex items-center gap-0.5">
                      <div className="min-w-0 flex-1">
                        <NavLink
                          item={item}
                          collapsed={collapsed}
                          active={active}
                          onNavigate={closeMobileSidebar}
                        />
                      </div>
                      {hasChildren ? (
                        <ExpandButton
                          open={childrenOpen}
                          label={item.label}
                          collapsed={collapsed}
                          onToggle={() => toggleParentOpen(item.href)}
                        />
                      ) : null}
                    </div>
                    {hasChildren && childrenOpen ? (
                      <ul
                        className={cn(
                          "mt-0.5 ml-3 space-y-px border-l border-white/15 pl-2",
                          collapsed && "lg:hidden",
                        )}
                      >
                        {item.children?.map((child) => (
                          <li key={child.href}>
                            <ChildLink
                              href={child.href}
                              label={child.label}
                              icon={child.icon}
                              active={
                                sidebarReady &&
                                isLeafActive(pathname, child.href, leafHrefs)
                              }
                              onNavigate={closeMobileSidebar}
                            />
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <SidebarCollapseButton
        collapsed={collapsed}
        isExpanded={isExpanded}
        onToggle={toggleSidebar}
      />
    </aside>
  );
}

function SidebarCollapseButton({
  collapsed,
  isExpanded,
  onToggle,
}: {
  collapsed: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const { ref, triggerProps } = useIconHover();
  const label = isExpanded ? "Réduire le menu" : "Étendre le menu";
  const Icon = isExpanded ? PanelLeftCloseIcon : PanelLeftOpenIcon;

  return (
    <div
      className={cn(
        "mt-auto hidden border-t border-white/10 p-2 lg:block",
        collapsed && "lg:px-1",
      )}
    >
      <button
        type="button"
        {...triggerProps}
        onClick={onToggle}
        className={cn(
          "flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-sm text-white/80 hover:bg-white/10 hover:text-white",
          "focus-visible:ring-2 focus-visible:ring-jba-orange focus-visible:outline-none",
          collapsed && "lg:justify-center lg:px-0",
        )}
        aria-label={label}
        aria-pressed={collapsed}
      >
        <Icon ref={ref} size={18} className="shrink-0" aria-hidden />
        <span className={cn(collapsed && "lg:hidden")}>{label}</span>
      </button>
    </div>
  );
}

function ExpandButton({
  open,
  label,
  collapsed,
  onToggle,
}: {
  open: boolean;
  label: string;
  collapsed: boolean;
  onToggle: () => void;
}) {
  const { ref, triggerProps } = useIconHover();

  return (
    <button
      type="button"
      {...triggerProps}
      onClick={onToggle}
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-md text-white/70 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-jba-orange focus-visible:outline-none",
        collapsed && "lg:hidden",
      )}
      aria-expanded={open}
      aria-label={`${open ? "Replier" : "Déplier"} ${label}`}
    >
      <ChevronDownIcon
        ref={ref}
        size={16}
        className={cn(
          "transition-transform duration-150",
          open ? "rotate-0" : "-rotate-90",
        )}
        aria-hidden
      />
    </button>
  );
}
