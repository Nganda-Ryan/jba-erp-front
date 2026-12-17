"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { buildAppMenuConfig } from "@/config/menus/app-menu.config";
import { useCommandPalette } from "@/context/CommandPaletteContext";
import { flattenMenuItems } from "@/lib/layout/menu-groups";
import { useMyPermissions } from "@/hooks/useMyPermissions";
import { filterMenuByRoles } from "@/lib/rbac/filter-menu-by-roles";
import {
  useSessionRequestHolderFlags,
  useSessionRoleAssignments,
  useSessionRoles,
} from "@/store/sessionUserStore";

export default function CommandPalette() {
  const router = useRouter();
  const roles = useSessionRoles();
  const roleAssignments = useSessionRoleAssignments();
  const holderFlags = useSessionRequestHolderFlags();
  const permissionsQuery = useMyPermissions();
  const permissions = useMemo(
    () =>
      permissionsQuery.data?.error
        ? []
        : (permissionsQuery.data?.data?.permissions ?? []),
    [permissionsQuery.data],
  );
  const permissionCodes = useMemo(
    () => permissions.map((item) => item.code),
    [permissions],
  );
  const { open, setOpen } = useCommandPalette();
  const items = useMemo(() => {
    const seen = new Set<string>();
    return flattenMenuItems(
      filterMenuByRoles(buildAppMenuConfig(), roles, roleAssignments, {
        permissionCodes,
        permissions,
        isProjectManager: holderFlags.isProjectManager,
        isPoleLead: holderFlags.isPoleLead,
      }),
    ).filter((item) => {
      if (seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    });
  }, [holderFlags, permissionCodes, permissions, roleAssignments, roles]);
  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Rechercher dans le portail"
      description="Tapez pour filtrer les pages, puis Entrée pour ouvrir."
    >
      <Command className="rounded-none">
        <CommandInput placeholder="Aller à une page..." />
        <CommandList>
          <CommandEmpty>
            Aucune page ne correspond. Les dossiers et timesheets arriveront
            dans cette recherche plus tard.
          </CommandEmpty>
          <CommandGroup heading="Navigation">
            {items.map((item) => (
              <CommandItem
                key={item.href}
                value={`${item.label} ${item.href}`}
                onSelect={() => {
                  setOpen(false);
                  router.push(item.href);
                }}
                onPointerDown={(event) => {
                  event.preventDefault();
                  setOpen(false);
                  router.push(item.href);
                }}
              >
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
