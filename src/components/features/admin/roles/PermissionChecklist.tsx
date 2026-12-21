"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { t } from "@/i18n/t";
import { groupPermissionCatalogModules } from "@/lib/permissions/group-catalog";
import {
  getPermissionCopy,
  type PermissionLocale,
} from "@/lib/permissions/permission-copy";
import { permissionModuleLabel } from "@/lib/permissions/module-labels";
import {
  canAssignSalaryPermissions,
  isSalaryRestrictedPermission,
} from "@/lib/permissions/salary-permissions";
import type {
  PermissionCatalogItemDto,
  PermissionCatalogModuleDto,
} from "@/types/dto/permissions/permission-catalog.dto";
import { cn } from "@/lib/utils";

type PermissionChecklistProps = {
  items: PermissionCatalogItemDto[];
  domains: string[];
  modules?: PermissionCatalogModuleDto[];
  value: string[];
  onChange?: (next: string[]) => void;
  roleCode: string;
  readOnly?: boolean;
  disabled?: boolean;
  idPrefix?: string;
  errorMessage?: string;
  layout?: "compact" | "assign";
  locale?: PermissionLocale;
};

export function PermissionChecklist({
  items,
  domains,
  modules,
  value,
  onChange,
  roleCode,
  readOnly = false,
  disabled = false,
  idPrefix = "perm",
  errorMessage,
  layout = "compact",
  locale = "fr",
}: PermissionChecklistProps) {
  const [search, setSearch] = useState("");
  const selected = useMemo(() => new Set(value), [value]);
  const groups = useMemo(
    () => groupPermissionCatalogModules(modules, items, domains, search, locale),
    [modules, items, domains, search, locale],
  );

  const canSalary = canAssignSalaryPermissions(roleCode);
  const locked = readOnly || disabled;
  const isAssign = layout === "assign";
  const panelClass = isAssign
    ? "max-h-[min(58vh,520px)]"
    : "max-h-[min(50vh,420px)]";

  const flatFilteredCodes = useMemo(
    () => groups.flatMap((group) => group.items.map((item) => item.code)),
    [groups],
  );

  function toggle(code: string) {
    if (locked || !onChange) return;
    if (
      isSalaryRestrictedPermission(code) &&
      !canAssignSalaryPermissions(roleCode)
    ) {
      return;
    }
    const next = new Set(selected);
    if (next.has(code)) next.delete(code);
    else next.add(code);
    onChange([...next].sort((a, b) => a.localeCompare(b)));
  }

  function setModuleSelection(codes: string[], enable: boolean) {
    if (locked || !onChange) return;
    const next = new Set(selected);
    for (const code of codes) {
      if (
        isSalaryRestrictedPermission(code) &&
        !canAssignSalaryPermissions(roleCode)
      ) {
        if (!enable) next.delete(code);
        continue;
      }
      if (enable) next.add(code);
      else next.delete(code);
    }
    onChange([...next].sort((a, b) => a.localeCompare(b)));
  }

  function toggleAllFiltered() {
    if (locked || !onChange || flatFilteredCodes.length === 0) return;
    const allSelected = flatFilteredCodes.every((code) => selected.has(code));
    setModuleSelection(flatFilteredCodes, !allSelected);
  }

  const allFilteredSelected =
    flatFilteredCodes.length > 0 &&
    flatFilteredCodes.every((code) => selected.has(code));

  return (
    <div className="flex flex-col gap-3">
      {!readOnly ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1 flex flex-col gap-1.5">
            <Label htmlFor={`${idPrefix}-search`}>
              {t("admin.roles.permissions.searchLabel")}
            </Label>
            <Input
              id={`${idPrefix}-search`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("admin.roles.permissions.searchPlaceholder")}
              disabled={disabled}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            disabled={disabled || flatFilteredCodes.length === 0}
            onClick={toggleAllFiltered}
          >
            {allFilteredSelected
              ? t("admin.roles.permissions.clearFiltered")
              : t("admin.roles.permissions.selectFiltered")}
          </Button>
        </div>
      ) : null}

      <p className="text-xs text-muted-foreground">
        {t("admin.roles.permissions.selectedCount", undefined, {
          count: String(selected.size),
        })}
      </p>

      {errorMessage ? (
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <div
        className={cn(
          "space-y-2 overflow-y-auto rounded-md border border-border p-2",
          panelClass,
        )}
      >
        {groups.length === 0 ? (
          <p className="p-2 text-sm text-muted-foreground">
            {t("admin.roles.permissions.empty")}
          </p>
        ) : (
          groups.map((group) => {
            const codes = group.items.map((item) => item.code);
            const moduleSelected = codes.filter((code) => selected.has(code)).length;
            const moduleAll = moduleSelected === codes.length && codes.length > 0;

            return (
              <Collapsible
                key={group.domain}
                defaultOpen={isAssign || search.length > 0}
                className="group"
              >
                <div className="rounded-md border border-border/80 bg-muted/20">
                  <div className="flex items-center gap-2 px-2 py-1.5">
                    <CollapsibleTrigger asChild>
                      <button
                        type="button"
                        className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm font-medium"
                      >
                        <ChevronDown
                          className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
                          aria-hidden
                        />
                        <span className="truncate">
                          {permissionModuleLabel(group.domain, locale)}
                        </span>
                        <span className="text-xs font-normal text-muted-foreground">
                          {moduleSelected}/{codes.length}
                        </span>
                      </button>
                    </CollapsibleTrigger>
                    {!readOnly ? (
                      <div className="flex shrink-0 gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          disabled={disabled || moduleAll}
                          onClick={() => setModuleSelection(codes, true)}
                        >
                          {t("admin.roles.permissions.moduleAll")}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          disabled={disabled || moduleSelected === 0}
                          onClick={() => setModuleSelection(codes, false)}
                        >
                          {t("admin.roles.permissions.moduleNone")}
                        </Button>
                      </div>
                    ) : null}
                  </div>
                  <CollapsibleContent>
                    <ul className="space-y-1 border-t border-border/60 px-2 py-2">
                      {group.items.map((item) => {
                        const salaryLocked =
                          item.isSalaryRestricted && !canSalary && !readOnly;
                        const checked = selected.has(item.code);
                        const itemDisabled =
                          locked || salaryLocked || (readOnly && !checked);
                        const copy = getPermissionCopy(item.code, locale);

                        return (
                          <li key={item.code}>
                            <label
                              className={cn(
                                "flex cursor-pointer items-start gap-2 rounded-md px-1 py-0.5",
                                itemDisabled && !readOnly && "cursor-not-allowed opacity-60",
                                readOnly && "cursor-default",
                              )}
                            >
                              <input
                                type="checkbox"
                                className="mt-0.5 size-4 shrink-0 accent-primary"
                                checked={checked}
                                disabled={itemDisabled}
                                onChange={() => toggle(item.code)}
                                aria-label={copy.label}
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-medium text-foreground">
                                  {copy.label}
                                </span>
                                {copy.description ? (
                                  <span className="mt-0.5 block text-xs text-muted-foreground">
                                    {copy.description}
                                  </span>
                                ) : null}
                                <span className="mt-0.5 block font-mono text-[11px] text-muted-foreground/80">
                                  {item.code}
                                </span>
                              </span>
                              {item.isSalaryRestricted ? (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span
                                      className="inline-flex shrink-0 text-muted-foreground"
                                      tabIndex={0}
                                    >
                                      <Lock size={14} aria-hidden />
                                    </span>
                                  </TooltipTrigger>
                                  <TooltipContent className="z-[100010]">
                                    {t("admin.roles.permissions.salaryHelp")}
                                  </TooltipContent>
                                </Tooltip>
                              ) : null}
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            );
          })
        )}
      </div>
    </div>
  );
}